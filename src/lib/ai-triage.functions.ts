import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// AI triage using Lovable AI Gateway (google/gemini-2.5-flash)
export const triageApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ application_id: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    // Admin/reviewer only
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    const { data: isReviewer } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "reviewer" });
    if (!isAdmin && !isReviewer) throw new Error("Forbidden");

    const { data: app, error } = await context.supabase
      .from("applications")
      .select("id, full_name, phone, country, city, household_size, need_type, requested_amount, currency, situation, hsi_score, hsi_band, photos, program_id, created_at")
      .eq("id", data.application_id)
      .maybeSingle();
    if (error || !app) throw new Error(error?.message ?? "Application not found");

    // Deterministic missing-data check (always shown, independent of AI)
    const ruleMissing: string[] = [];
    if (!app.phone) ruleMissing.push("رقم التواصل");
    if (!app.city) ruleMissing.push("المدينة / المحافظة");
    if (!app.household_size) ruleMissing.push("عدد أفراد الأسرة");
    if (!app.requested_amount) ruleMissing.push("المبلغ المطلوب");
    if (app.hsi_score == null) ruleMissing.push("استبيان HSI");
    if (!app.photos || app.photos.length === 0) ruleMissing.push("صور المسكن");
    if (!app.program_id) ruleMissing.push("البرنامج المختار");
    if ((app.situation ?? "").trim().length < 80) ruleMissing.push("وصف الحالة مختصر جداً");

    const apiKey = process.env.LOVABLE_API_KEY!;
    const prompt = `أنت مساعد لفريق مراجعة طلبات المساعدة السكنية. قيّم الطلب مبدئياً بموضوعية (القرار النهائي لمراجع بشري):

الدولة/المدينة: ${app.country}${app.city ? ` / ${app.city}` : ""}
عدد الأسرة: ${app.household_size ?? "غير محدد"}
نوع الحاجة: ${app.need_type}
المبلغ المطلوب: ${app.requested_amount ?? "غير محدد"} ${app.currency ?? ""}
مؤشر HSI: ${app.hsi_score ?? "غير متوفر"} (${app.hsi_band ?? "-"})
عدد الصور المرفقة: ${app.photos?.length ?? 0}
الوصف:
${app.situation}

بيانات ناقصة مكتشفة آلياً: ${ruleMissing.join("، ") || "لا شيء"}

أعد كائن JSON فقط بالحقول:
{
  "priority": "عالية" | "متوسطة" | "منخفضة",
  "score": رقم 0-100 لمدى إلحاح الحاجة,
  "reason": سبب موجز بجملة واحدة للترتيب المبدئي,
  "missing_data": [بيانات أو مستندات ناقصة إضافية يحتاجها المراجع من الوصف],
  "red_flags": [إشارات تحذير مختصرة إن وُجدت],
  "recommendation": "approve" | "review" | "reject",
  "summary": ملخص من 2-3 جمل,
  "next_steps": [خطوات موصى بها للمراجع]
}`;


    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "أنت مساعد لتقييم طلبات المساعدة الإنسانية. تُخرج JSON صالحاً فقط." },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      if (res.status === 429) throw new Error("تم تجاوز حد الاستخدام مؤقتاً — حاول لاحقاً.");
      if (res.status === 402) throw new Error("رصيد الذكاء الاصطناعي منتهٍ — يُرجى إعادة الشحن.");
      throw new Error(`AI error ${res.status}: ${text.slice(0, 200)}`);
    }

    const json = await res.json();
    const raw = json.choices?.[0]?.message?.content ?? "{}";
    let parsed: any;
    try { parsed = JSON.parse(raw); } catch { parsed = { summary: raw, priority: "متوسطة", score: 50, recommendation: "review", red_flags: [], next_steps: [] }; }
    const aiMissing = Array.isArray(parsed.missing_data) ? parsed.missing_data.map(String) : [];
    parsed.missing_data = Array.from(new Set([...ruleMissing, ...aiMissing]));
    parsed.reason = typeof parsed.reason === "string" ? parsed.reason : parsed.summary;

    // Persist assessment for audit
    const { data: saved } = await context.supabase
      .from("ai_assessments")
      .insert({
        application_id: data.application_id,
        actor_id: context.userId,
        model: "google/gemini-2.5-flash",
        prompt,
        response: parsed,
        score: typeof parsed.score === "number" ? parsed.score : null,
        priority: parsed.priority ?? null,
        recommendation: parsed.recommendation ?? null,
        red_flags: parsed.red_flags ?? [],
        summary: parsed.summary ?? null,
      })
      .select("id, created_at")
      .single();

    return { ...parsed, assessment_id: saved?.id, created_at: saved?.created_at };
  });

