import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { BASE_CURRENCY, toEGP } from "@/lib/currency";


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

export const listActiveCampaigns = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data, error } = await sb
    .from("campaigns")
    .select("id, slug, title, summary, category, country, city, cover_image_url, goal_amount, raised_amount, currency, status, created_at")
    .in("status", ["active", "completed"])
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return { data: [], error: error.message };
  return { data: data ?? [], error: null };
});

export const getTransparencyStats = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const [{ data: campaigns }, { data: donations }] = await Promise.all([
    sb.from("campaigns").select("id, status, goal_amount, raised_amount, currency").in("status", ["active", "completed"]),
    sb.from("public_donation_feed").select("id, amount, currency, created_at").limit(1000),
  ]);
  const totalCampaigns = campaigns?.length ?? 0;
  const completed = campaigns?.filter((c) => c.status === "completed").length ?? 0;
  const totalRaised = (campaigns ?? []).reduce((s, c) => s + toEGP(c.raised_amount, c.currency), 0);
  const totalDonations = donations?.length ?? 0;
  return { totalCampaigns, completed, totalRaised, totalDonations, currency: BASE_CURRENCY };
});

export const getPublicDonationFeed = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data } = await sb
    .from("public_donation_feed")
    .select("id, campaign_title, display_name, amount, currency, message, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  return data ?? [];
});

const applicationSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional(),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional(),
  household_size: z.number().int().min(1).max(50).optional(),
  need_type: z.enum(["build", "renovation", "rent_sponsorship", "disaster_relief", "islamic_finance", "other"]),
  program_id: z.string().uuid().optional(),
  requested_amount: z.number().min(0).max(10_000_000).optional(),
  situation: z.string().trim().min(20).max(4000),
});


export const submitApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => applicationSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { error, data: row } = await context.supabase
      .from("applications")
      .insert({ ...data, applicant_id: context.userId })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });
