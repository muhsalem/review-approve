import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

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

export const listStories = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data } = await sb
    .from("success_stories")
    .select("id, title, summary, body, before_image_url, after_image_url, country, city, created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(60);
  return data ?? [];
});

export const listPartners = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data } = await sb
    .from("partners")
    .select("id, name, logo_url, website_url, sort_order")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
  return data ?? [];
});

export const listFaqs = createServerFn({ method: "GET" }).handler(async () => {
  const sb = serverPublic();
  const { data } = await sb
    .from("faqs")
    .select("id, question, answer, category, sort_order")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
  return data ?? [];
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10).max(4000),
});
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => contactSchema.parse(i))
  .handler(async ({ data }) => {
    const sb = serverPublic();
    const { error } = await sb.from("contact_messages").insert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const subscribeSchema = z.object({
  email: z.string().trim().email().max(200),
  locale: z.string().trim().max(5).default("ar"),
});
export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => subscribeSchema.parse(i))
  .handler(async ({ data }) => {
    const sb = serverPublic();
    const { error } = await sb.from("newsletter_subscribers").upsert(
      { email: data.email.toLowerCase(), locale: data.locale, is_active: true },
      { onConflict: "email" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listMyNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("notifications")
      .select("id, type, title, body, link, is_read, created_at")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(30);
    return data ?? [];
  });

export const markNotificationRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    await context.supabase.from("notifications").update({ is_read: true }).eq("id", data.id).eq("user_id", context.userId);
    return { ok: true };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await context.supabase.from("notifications").update({ is_read: true }).eq("user_id", context.userId).eq("is_read", false);
    return { ok: true };
  });
