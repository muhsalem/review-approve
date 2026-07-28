import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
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

export const getCampaignBySlug = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => z.object({ slug: z.string().trim().min(1).max(80) }).parse(i))
  .handler(async ({ data }) => {
    const sb = serverPublic();
    const { data: c, error } = await sb
      .from("campaigns")
      .select("id, slug, title, summary, description, category, country, city, cover_image_url, goal_amount, raised_amount, currency, status, created_at")
      .eq("slug", data.slug)
      .in("status", ["active", "completed"])
      .maybeSingle();
    if (error) return { campaign: null, updates: [] as any[] };
    if (!c) return { campaign: null, updates: [] as any[] };
    const { data: updates } = await sb
      .from("campaign_updates")
      .select("id, title, body, created_at")
      .eq("campaign_id", c.id)
      .order("created_at", { ascending: false })
      .limit(20);
    return { campaign: c, updates: updates ?? [] };
  });
