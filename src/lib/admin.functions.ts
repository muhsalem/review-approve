import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { BASE_CURRENCY, toEGP } from "@/lib/currency";

function createOptionalClient(token?: string | null) {
  const url = process.env.SUPABASE_URL!;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

async function assertAdmin(context: any) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden");
}

export const listMyApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("applications")
      .select("id, full_name, need_type, status, requested_amount, currency, created_at, hsi_score, hsi_band, case_stage, sla_due_at, programs(id, name)")
      .eq("applicant_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const listMyDonations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("donations")
      .select("id, amount, currency, status, created_at, campaign_id, message, is_anonymous, campaigns(id, slug, title)")
      .eq("donor_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as Array<{
      id: string; amount: number; currency: string; status: string; created_at: string;
      campaign_id: string | null; message: string | null; is_anonymous: boolean;
      campaigns: { id: string; slug: string; title: string } | null;
    }>;
  });

export const getMyRoles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => r.role);
  });

export const listAdminCampaigns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("campaigns")
      .select("id, slug, title, status, goal_amount, raised_amount, currency, created_at, category")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const listAdminApplications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("applications")
      .select("id, full_name, country, city, need_type, requested_amount, currency, status, situation, created_at, hsi_score, hsi_band, case_stage, sla_due_at, program_id, programs(id, name)")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const setCampaignStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["draft", "pending", "approved", "active", "completed", "archived"]),
  reason: z.string().trim().min(5, "التبرير مطلوب").max(2000),
});

export const setCampaignStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => setCampaignStatusSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: prev } = await context.supabase
      .from("campaigns").select("status").eq("id", data.id).maybeSingle();
    const patch: any = { status: data.status };
    if (data.status === "approved" || data.status === "active") {
      patch.approved_by = context.userId;
      patch.approved_at = new Date().toISOString();
    }
    const { error } = await context.supabase.from("campaigns").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    await context.supabase.from("decision_log").insert({
      entity_type: "campaign",
      entity_id: data.id,
      actor_id: context.userId,
      from_status: prev?.status ?? null,
      to_status: data.status,
      reason: data.reason,
    });
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId,
      action: `campaign.status.${data.status}`,
      entity_type: "campaign",
      entity_id: data.id,
      metadata: { reason: data.reason, from: prev?.status ?? null },
    });
    return { ok: true };
  });

const setApplicationStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["submitted", "under_review", "approved", "rejected"]),
  reviewer_notes: z.string().trim().max(2000).optional(),
  reason: z.string().trim().min(5, "التبرير مطلوب").max(2000),
  ai_assessment_id: z.string().uuid().optional(),
});

export const setApplicationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => setApplicationStatusSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: prev } = await context.supabase
      .from("applications").select("status").eq("id", data.id).maybeSingle();
    const { error } = await context.supabase
      .from("applications")
      .update({
        status: data.status,
        reviewer_notes: data.reviewer_notes ?? null,
        reviewed_by: context.userId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await context.supabase.from("decision_log").insert({
      entity_type: "application",
      entity_id: data.id,
      actor_id: context.userId,
      from_status: prev?.status ?? null,
      to_status: data.status,
      reason: data.reason,
      ai_assessment_id: data.ai_assessment_id ?? null,
      metadata: data.reviewer_notes ? { reviewer_notes: data.reviewer_notes } : null,
    });
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId,
      action: `application.status.${data.status}`,
      entity_type: "application",
      entity_id: data.id,
      metadata: { reason: data.reason, from: prev?.status ?? null, ai_assessment_id: data.ai_assessment_id ?? null },
    });
    return { ok: true };
  });

const historySchema = z.object({
  entity_type: z.enum(["application", "campaign"]),
  entity_id: z.string().uuid(),
});

export const getDecisionHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => historySchema.parse(i))
  .handler(async ({ data, context }) => {
    const [decisions, assessments] = await Promise.all([
      context.supabase.from("decision_log")
        .select("id, from_status, to_status, reason, actor_id, ai_assessment_id, metadata, created_at")
        .eq("entity_type", data.entity_type)
        .eq("entity_id", data.entity_id)
        .order("created_at", { ascending: false }),
      data.entity_type === "application"
        ? context.supabase.from("ai_assessments")
            .select("id, model, score, priority, recommendation, summary, red_flags, actor_id, created_at")
            .eq("application_id", data.entity_id)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [], error: null } as any),
    ]);
    if (decisions.error) throw new Error(decisions.error.message);
    return {
      decisions: decisions.data ?? [],
      assessments: (assessments as any).data ?? [],
    };
  });


const createCampaignSchema = z.object({
  slug: z.string().trim().min(3).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(3).max(200),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().max(5000).optional(),
  category: z.enum(["build", "renovation", "rent_sponsorship", "disaster_relief", "islamic_finance", "other"]),
  country: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  cover_image_url: z.string().url().optional().or(z.literal("")),
  goal_amount: z.number().min(1).max(100_000_000),
  currency: z.string().trim().length(3).default(BASE_CURRENCY),
  status: z.enum(["draft", "active"]).default("active"),
});

export const createCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => createCampaignSchema.parse(i))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row: any = { ...data, created_by: context.userId };
    if (!row.cover_image_url) delete row.cover_image_url;
    if (data.status === "active") {
      row.approved_by = context.userId;
      row.approved_at = new Date().toISOString();
    }
    const { data: created, error } = await context.supabase
      .from("campaigns")
      .insert(row)
      .select("id, slug")
      .single();
    if (error) throw new Error(error.message);
    await context.supabase.from("audit_log").insert({
      actor_id: context.userId,
      action: "campaign.create",
      entity_type: "campaign",
      entity_id: created.id,
    });
    return created;
  });

const pledgeSchema = z.object({
  campaign_id: z.string().uuid(),
  amount: z.number().min(1).max(10_000_000),
  currency: z.string().trim().length(3).default(BASE_CURRENCY),
  fund_type: z.enum(["zakat", "sadaqah", "sadaqah_jariyah", "waqf", "csr"]).default("sadaqah"),
  is_anonymous: z.boolean().default(false),
  display_name: z.string().trim().max(100).optional(),
  donor_email: z.string().trim().email().max(200).optional().or(z.literal("")),
  donor_phone: z.string().trim().max(30).optional(),
  message: z.string().trim().max(500).optional(),
  subprogram: z.string().trim().max(60).optional(),
});

// يسجّل نيّة/تعهّد التبرع (للزوار أو المسجّلين دون جدار دخول إجباري) مع حفظ الفصل المحاسبي للأوعية،
// وتبقى حالة التحصيل والتخصيص خاضعة للمراجعة البشرية وبوابة الدفع المرخصة وفق القانون 149/2019.
export const pledgeDonation = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => pledgeSchema.parse(i))
  .handler(async ({ data }) => {
    const authHeader = getRequest()?.headers?.get("authorization");
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
    const validJwt = token && token.split(".").length === 3 ? token : null;

    let userId: string | null = null;
    let client = createOptionalClient(null);

    if (validJwt) {
      const authed = createOptionalClient(validJwt);
      const { data: claimsRes, error: claimsErr } = await authed.auth.getClaims(validJwt);
      if (!claimsErr && claimsRes?.claims?.sub) {
        userId = claimsRes.claims.sub;
        client = authed;
      }
    }

    const donationId = crypto.randomUUID();
    const { error } = await client
      .from("donations")
      .insert({
        id: donationId,
        campaign_id: data.campaign_id,
        donor_id: userId,
        amount: data.amount,
        currency: data.currency || BASE_CURRENCY,
        fund_type: data.fund_type,
        provider: "manual",
        status: "pending",
        is_anonymous: data.is_anonymous,
        display_name: data.is_anonymous ? null : data.display_name || null,
        donor_email: data.donor_email ? data.donor_email.trim().toLowerCase() : null,
        donor_phone: data.donor_phone?.trim() || null,
        message: data.message ?? null,
        subprogram: data.subprogram ?? null,
      });
    if (error) throw new Error(error.message);
    return { id: donationId, reference: donationId.slice(0, 8).toUpperCase() };
  });

/** يربط التبرعات غير المرتبطة بالحالات المعتمدة تلقائياً وفق فئة البرنامج والأقدمية. */
export const autoLinkDonations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const [{ data: donations }, { data: apps }] = await Promise.all([
      context.supabase
        .from("donations")
        .select("id, amount, campaign_id, subprogram, campaigns(category)")
        .is("application_id", null)
        .order("created_at", { ascending: true })
        .limit(500),
      context.supabase
        .from("applications")
        .select("id, need_type, hsi_score, created_at")
        .eq("status", "approved")
        .order("hsi_score", { ascending: false })
        .limit(500),
    ]);

    let linked = 0;
    const cursor: Record<string, number> = {};
    for (const d of donations ?? []) {
      const category = (d as any).campaigns?.category;
      if (!category) continue;
      const pool = (apps ?? []).filter((a: any) => a.need_type === category);
      if (pool.length === 0) continue;
      const idx = (cursor[category] ?? 0) % pool.length;
      cursor[category] = idx + 1;
      const target = pool[idx] as any;
      const { error } = await context.supabase
        .from("donations")
        .update({ application_id: target.id })
        .eq("id", d.id);
      if (!error) linked++;
    }

    if (linked > 0) {
      await context.supabase.from("audit_log").insert({
        actor_id: context.userId,
        action: "donations.auto_link",
        entity_type: "donation",
        metadata: { linked },
      });
    }
    return { linked };
  });

/** إجمالي التبرعات المرتبطة بكل حالة معتمدة (مقوّمة بالجنيه المصري الموحّد). */
export const getCaseFunding = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("donations")
      .select("application_id, amount, currency, status, subprogram")
      .not("application_id", "is", null);
    if (error) throw new Error(error.message);
    const map: Record<string, { total: number; currency: string; count: number }> = {};
    for (const d of data ?? []) {
      const key = d.application_id as string;
      map[key] ??= { total: 0, currency: BASE_CURRENCY, count: 0 };
      map[key].total += toEGP(d.amount, d.currency);
      map[key].count++;
    }
    return map;
  });

