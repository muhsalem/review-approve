import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function createGrievanceClient(token?: string | null) {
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

export const GRIEVANCE_TYPES = [
  { key: "eligibility_appeal", label: "تظلّم من رفض طلب مساعدة أو درجة مؤشر الأمن السكني (HSI)" },
  { key: "delay_sla", label: "تأخّر مراجعة الحالة عن المهلة المعلَنة (SLA)" },
  { key: "contractor_quality", label: "شكوى من جودة أعمال المقاول أو خامات البناء والترميم" },
  { key: "misconduct_report", label: "بلاغ نزاهة (تضارب مصالح / طلب رسوم أو وساطة محظورة)" },
  { key: "data_privacy", label: "شكوى تتعلق بخصوصية بيانات الأسرة أو الصور" },
  { key: "other", label: "تظلّم أو ملاحظة رقابية أخرى" },
] as const;

const submitGrievanceSchema = z.object({
  applicant_name: z.string().trim().min(2, "الاسم مطلوب (أو اكتب: مبلّغ سرّي)").max(120),
  contact_phone: z.string().trim().max(30).optional(),
  contact_email: z.string().trim().email("بريد إلكتروني غير صالح").max(200).optional().or(z.literal("")),
  grievance_type: z.enum([
    "eligibility_appeal",
    "delay_sla",
    "contractor_quality",
    "misconduct_report",
    "data_privacy",
    "other",
  ]),
  reference_code: z.string().trim().max(60).optional(),
  governorate: z.string().trim().max(80).optional(),
  details: z.string().trim().min(20, "يرجى شرح التظلّم أو البلاغ بما لا يقل عن 20 حرفاً").max(4000),
});

export const submitGrievance = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => submitGrievanceSchema.parse(i))
  .handler(async ({ data }) => {
    const authHeader = getRequest()?.headers?.get("authorization");
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
    const validJwt = token && token.split(".").length === 3 ? token : null;

    let userId: string | null = null;
    let client = createGrievanceClient(null);

    if (validJwt) {
      const authed = createGrievanceClient(validJwt);
      const { data: claimsRes, error: claimsErr } = await authed.auth.getClaims(validJwt);
      if (!claimsErr && claimsRes?.claims?.sub) {
        userId = claimsRes.claims.sub;
        client = authed;
      }
    }

    const id = crypto.randomUUID();
    const trackingCode = `GRV-${id.slice(0, 8).toUpperCase()}`;
    const slaDue = new Date(Date.now() + 14 * 86400000).toISOString();

    const { error } = await client.from("grievances").insert({
      id,
      user_id: userId,
      applicant_name: data.applicant_name,
      contact_phone: data.contact_phone?.trim() || null,
      contact_email: data.contact_email ? data.contact_email.trim().toLowerCase() : null,
      grievance_type: data.grievance_type,
      reference_code: data.reference_code?.trim() || trackingCode,
      governorate: data.governorate?.trim() || null,
      details: data.details,
      status: "submitted",
      sla_due_at: slaDue,
    });

    if (error) throw new Error(error.message);

    if (userId) {
      try {
        await client.rpc("notify_staff", {
          _type: "grievance",
          _title: "تظلّم أو بلاغ رقابي جديد",
          _body: `${trackingCode} — ${data.governorate ?? "غير محدد"}`,
          _link: "/admin/incoming",
        });
      } catch {
        // الإشعار الداخلي غير حاسم لنجاح قيد التظلم
      }
    }

    return { id, trackingCode, slaDue };
  });
