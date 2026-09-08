import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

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

/** قائمة عامة بالوحدات المعتمدة — بدون بيانات تواصل أو هوية المالك. */
export const listPublicVacancies = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data, error } = await sb
    .from("public_vacancy_feed")
    .select("id, unit_type, offer_type, governorate, city, rooms, area_sqm, monthly_rent, currency, unit_condition, available_from, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
});

/** خريطة الاحتياج السكني حسب المحافظة — بيانات مجمّعة مجهولة الهوية. */
export const getHousingNeedByRegion = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data, error } = await sb.rpc("housing_need_by_region");
  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
});

const vacancySchema = z.object({
  unit_type: z.string().trim().min(2).max(80),
  offer_type: z.enum(["free", "subsidized", "social_rent", "temporary", "shared"]),
  governorate: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
  rooms: z.number().int().min(1).max(20),
  area_sqm: z.number().min(1).max(2000).optional(),
  monthly_rent: z.number().min(0).max(1_000_000).optional(),
  currency: z.string().trim().min(2).max(8).default("EGP"),
  unit_condition: z.string().trim().max(200).optional(),
  available_from: z.string().trim().max(20).optional(),
  contact_phone: z.string().trim().max(30).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const createVacancy = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => vacancySchema.parse(i))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("housing_vacancies")
      .insert({ ...data, owner_id: context.userId })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

export const listMyVacancies = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("housing_vacancies")
      .select("*")
      .eq("owner_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const listAllVacancies = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertStaff(context);
    const { data, error } = await context.supabase
      .from("housing_vacancies")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const setVacancyStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) =>
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pending", "approved", "matched", "withdrawn"]),
      reason: z.string().trim().min(5).max(500),
    }).parse(i),
  )
  .handler(async ({ data, context }) => {
    await assertStaff(context);
    const { error } = await context.supabase
      .from("housing_vacancies")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    await context.supabase.from("decision_log").insert({
      entity_type: "housing_vacancy",
      entity_id: data.id,
      actor_id: context.userId,
      to_status: data.status,
      reason: data.reason,
    });
    return { ok: true };
  });

/** مؤشرات عامة مجمّعة للوحة البيانات — أرقام إجمالية فقط بدون أي بيانات شخصية. */
export const getImpactStats = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const [stats, regions] = await Promise.all([
    sb.rpc("public_impact_stats"),
    sb.rpc("housing_need_by_region"),
  ]);
  if (stats.error) return { data: null, regions: [], error: stats.error.message };
  const row = (stats.data ?? [])[0] ?? null;
  return { data: row, regions: regions.data ?? [], error: null };
});
