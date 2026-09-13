import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { computeHsi, bandInfo, HSI_FACTORS } from "@/lib/hsi";

function serverPublic() {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function assertStaff(context: any) {
  const [admin, reviewer] = await Promise.all([
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    context.supabase.rpc("has_role", { _user_id: context.userId, _role: "reviewer" }),
  ]);
  if (!admin.data && !reviewer.data) throw new Error("Forbidden");
}

export const listPrograms = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data, error } = await sb
    .from("programs")
    .select("id, code, name, description, category, max_grant_amount, currency, sla_days")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) return [];
  return data ?? [];
});

const hsiSchema = z.object({
  application_id: z.string().uuid(),
  answers: z.record(z.string(), z.number().int().min(0).max(4)),
  notes: z.string().trim().max(2000).optional(),
});

export const saveHsiAssessment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => hsiSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const missing = HSI_FACTORS.filter((f) => data.answers[f.key] === undefined);
    if (missing.length) throw new Error("يجب الإجابة على كل عوامل المؤشر");

    const { score, band, factorScores } = computeHsi(data.answers);
    const { error, data: row } = await context.supabase
      .from("hsi_assessments")
      .insert({
        application_id: data.application_id,
        actor_id: context.userId,
        answers: data.answers,
        factor_scores: factorScores,
        score,
        band,
        notes: data.notes ?? null,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    const slaDays = bandInfo(band).slaDays;
    const due = new Date(Date.now() + slaDays * 86400000).toISOString();
    const { error: upErr } = await context.supabase
      .from("applications")
      .update({ hsi_score: score, hsi_band: band, sla_due_at: due })
      .eq("id", data.application_id);
    if (upErr) throw new Error(upErr.message);

    return { id: row.id, score, band, sla_due_at: due };
  });

const stageSchema = z.object({
  application_id: z.string().uuid(),
  to_stage: z.enum([
    "intake", "screening", "field_visit", "cost_estimate", "committee_review",
    "approved", "funding", "execution", "impact_verification", "closed", "rejected", "on_hold",
  ]),
  note: z.string().trim().min(5, "التبرير مطلوب (5 أحرف على الأقل)").max(2000),
});

export const advanceCaseStage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => stageSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const { data: current, error: readErr } = await context.supabase
      .from("applications")
      .select("case_stage")
      .eq("id", data.application_id)
      .single();
    if (readErr) throw new Error(readErr.message);

    const { error: upErr } = await context.supabase
      .from("applications")
      .update({ case_stage: data.to_stage })
      .eq("id", data.application_id);
    if (upErr) throw new Error(upErr.message);

    const { error: evErr } = await context.supabase.from("case_events").insert({
      application_id: data.application_id,
      actor_id: context.userId,
      from_stage: current?.case_stage ?? null,
      to_stage: data.to_stage,
      note: data.note,
    });
    if (evErr) throw new Error(evErr.message);

    return { ok: true, from: current?.case_stage ?? null, to: data.to_stage };
  });

export const getCaseFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ application_id: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    const [events, hsi] = await Promise.all([
      context.supabase
        .from("case_events")
        .select("id, from_stage, to_stage, note, created_at")
        .eq("application_id", data.application_id)
        .order("created_at", { ascending: false }),
      context.supabase
        .from("hsi_assessments")
        .select("id, score, band, factor_scores, answers, notes, created_at")
        .eq("application_id", data.application_id)
        .order("created_at", { ascending: false }),
    ]);
    return { events: events.data ?? [], assessments: hsi.data ?? [] };
  });

// ===== تقديم الطلب مع استبيان مؤشر الأمن السكني (من المستفيد نفسه) =====
const applyWithHsiSchema = z.object({
  full_name: z.string().trim().min(2, "الاسم قصير جداً").max(120),
  phone: z.string().trim().max(30).optional(),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
  household_size: z.number().int().min(1).max(50).optional(),
  need_type: z.enum(["build", "renovation", "rent_sponsorship", "disaster_relief", "islamic_finance", "other"]),
  program_id: z.string().uuid().optional(),
  requested_amount: z.number().min(0).max(10_000_000).optional(),
  situation: z.string().trim().min(20, "الرجاء تفصيل الحالة بما لا يقل عن 20 حرفاً").max(4000),
  photos: z.array(z.string().trim().min(1).max(400)).max(6).optional(),
  hsi_answers: z.record(z.string(), z.number().int().min(0).max(4)),
});

export const submitApplicationWithHsi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => applyWithHsiSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { hsi_answers, ...application } = data;
    const missing = HSI_FACTORS.filter((f) => hsi_answers[f.key] === undefined);
    if (missing.length) throw new Error("يجب الإجابة على كل أسئلة مؤشر الأمن السكني");

    const { score, band, factorScores } = computeHsi(hsi_answers);
    const slaDays = bandInfo(band).slaDays;
    const sla_due_at = new Date(Date.now() + slaDays * 86400000).toISOString();

    const { data: row, error } = await context.supabase
      .from("applications")
      .insert({
        ...application,
        applicant_id: context.userId,
        hsi_score: score,
        hsi_band: band,
        sla_due_at,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    const { error: hsiErr } = await context.supabase.from("hsi_assessments").insert({
      application_id: row.id,
      actor_id: context.userId,
      answers: hsi_answers,
      factor_scores: factorScores,
      score,
      band,
      notes: "تقييم ذاتي مقدَّم من صاحب الطلب عبر نموذج التقديم",
    });
    if (hsiErr) throw new Error(hsiErr.message);

    return { id: row.id, score, band, sla_due_at };
  });


// ===== طلب طوارئ سكنية فوري =====
const emergencySchema = z.object({
  full_name: z.string().trim().min(2, "الاسم قصير جداً").max(120),
  phone: z.string().trim().min(6, "رقم التواصل مطلوب").max(30),
  country: z.string().trim().min(2).max(80).default("مصر"),
  city: z.string().trim().min(2, "المحافظة/المدينة مطلوبة").max(80),
  household_size: z.number().int().min(1).max(50).optional(),
  danger: z.enum(["collapse", "fire", "eviction", "homeless", "flood", "other"]),
  situation: z.string().trim().min(20, "الرجاء وصف الحالة الطارئة بما لا يقل عن 20 حرفاً").max(4000),
});

const DANGER_ANSWERS: Record<string, Record<string, number>> = {
  collapse: { shelter_condition: 4, displacement_risk: 3, health_safety: 3 },
  fire: { shelter_condition: 4, displacement_risk: 4, health_safety: 4 },
  eviction: { shelter_condition: 2, displacement_risk: 3, health_safety: 1 },
  homeless: { shelter_condition: 4, displacement_risk: 4, health_safety: 3 },
  flood: { shelter_condition: 3, displacement_risk: 3, utilities: 4, health_safety: 3 },
  other: { shelter_condition: 3, displacement_risk: 3, health_safety: 2 },
};

export const submitEmergencyCase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => emergencySchema.parse(i))
  .handler(async ({ data, context }) => {
    const base: Record<string, number> = {
      income: 3,
      vulnerability: 2,
      crowding: 2,
      utilities: 3,
      ...(DANGER_ANSWERS[data.danger] ?? DANGER_ANSWERS['other']!),
    };
    const { score, band, factorScores } = computeHsi(base);
    const slaDays = Math.min(bandInfo(band).slaDays, 1);
    const sla_due_at = new Date(Date.now() + slaDays * 86400000).toISOString();

    const { data: program } = await context.supabase
      .from("programs")
      .select("id")
      .eq("code", "emergency_shelter")
      .maybeSingle();

    const { data: row, error } = await context.supabase
      .from("applications")
      .insert({
        applicant_id: context.userId,
        full_name: data.full_name,
        phone: data.phone,
        country: data.country,
        city: data.city,
        household_size: data.household_size ?? null,
        need_type: "disaster_relief",
        program_id: program?.id ?? null,
        situation: `[طلب طوارئ سكنية] ${data.situation}`,
        hsi_score: score,
        hsi_band: band,
        case_stage: "screening",
        sla_due_at,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);

    await context.supabase.from("hsi_assessments").insert({
      application_id: row.id,
      actor_id: context.userId,
      answers: base,
      factor_scores: factorScores,
      score,
      band,
      notes: "تقدير آلي سريع لحالة طوارئ سكنية",
    });

    await context.supabase.from("case_events").insert({
      application_id: row.id,
      actor_id: context.userId,
      from_stage: "intake",
      to_stage: "screening",
      note: "طلب طوارئ سكنية — تحويل فوري للفرز العاجل",
    });

    try {
      await context.supabase.rpc("notify_staff", {
        _type: "emergency_case",
        _title: "طلب طوارئ سكنية جديد",
        _body: `${data.full_name} — ${data.city} — مستوى المؤشر ${score}`,
        _link: "/admin/applications",
      });
    } catch {
      // الإشعار غير حاسم لنجاح الطلب
    }

    return { id: row.id, score, band, sla_due_at };
  });
