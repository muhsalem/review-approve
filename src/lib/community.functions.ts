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

const volunteerSchema = z.object({
  full_name: z.string().trim().min(2, "الاسم قصير جداً").max(120),
  email: z.string().trim().email("بريد إلكتروني غير صالح").max(255),
  phone: z.string().trim().max(30).optional(),
  governorate: z.string().trim().max(80).optional(),
  skill: z.string().trim().min(2, "اختر مجال التطوع").max(80),
  availability: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const submitVolunteer = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => volunteerSchema.parse(i))
  .handler(async ({ data }) => {
    const sb = serverPublic();
    const { error } = await sb.from("volunteers").insert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const csrSchema = z.object({
  company_name: z.string().trim().min(2, "اسم الشركة مطلوب").max(160),
  contact_name: z.string().trim().min(2, "اسم مسؤول التواصل مطلوب").max(120),
  email: z.string().trim().email("بريد إلكتروني غير صالح").max(255),
  phone: z.string().trim().max(30).optional(),
  partnership_type: z.string().trim().min(2, "اختر نوع الشراكة").max(80),
  estimated_budget: z.number().min(0).max(1_000_000_000).optional(),
  currency: z.string().trim().min(2).max(8).default("EGP"),
  message: z.string().trim().max(2000).optional(),
});

export const submitCsrPartnership = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => csrSchema.parse(i))
  .handler(async ({ data }) => {
    const sb = serverPublic();
    const { error } = await sb.from("csr_partnerships").insert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
