import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast, Toaster } from "sonner";
import { ScaleIcon, CheckCircle2Icon, ShieldAlertIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { GRIEVANCE_TYPES, submitGrievance } from "@/lib/grievances.functions";

export const Route = createFileRoute("/grievances")({
  head: () => ({
    meta: [
      { title: "التظلمات والشكاوى وبلاغات النزاهة — مؤسسة مَأوَى" },
      { name: "description", content: "آلية مستقلة ومجانية للتظلم من قرارات الاستحقاق أو الإبلاغ عن جودة المقاولين أو أي مخالفة لميثاق النزاهة والكرامة، بمهلة رد ملزمة خلال 14 يوماً." },
      { property: "og:title", content: "بوابة التظلمات وبلاغات النزاهة — مَأوَى" },
      { property: "og:description", content: "تُراجَع التظلمات من لجنة الامتثال والمراجعة الداخلية المستقلة عن فريق التنفيذ." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: GrievancesPage,
});

function GrievancesPage() {
  const fn = useServerFn(submitGrievance);
  const [receipt, setReceipt] = useState<{ trackingCode: string; slaDue: string } | null>(null);
  const [form, setForm] = useState({
    applicant_name: "",
    contact_phone: "",
    contact_email: "",
    grievance_type: "eligibility_appeal" as (typeof GRIEVANCE_TYPES)[number]["key"],
    reference_code: "",
    governorate: "",
    details: "",
  });

  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const m = useMutation({
    mutationFn: () => fn({ data: form }),
    onSuccess: (res) => {
      setReceipt({ trackingCode: res.trackingCode, slaDue: res.slaDue });
      toast.success("تم قيد التظلّم وإحالته إلى لجنة الامتثال المستقلة");
    },
    onError: (e: any) => toast.error(e.message ?? "تعذّر إرسال التظلّم"),
  });

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <Toaster richColors position="top-center" />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-10">
        <div className="flex items-center gap-3 mb-2">
          <ScaleIcon className="h-8 w-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-black text-primary">بوابة التظلمات وبلاغات النزاهة</h1>
        </div>
        <p className="text-muted-foreground mb-6 leading-relaxed">
          تلتزم مؤسسة مَأوَى بحق كل متقدّم أو متبرع أو جار أو مواطن في تقديم تظلّم أو بلاغ رقابي دون اشتراط إنشاء حساب، وتُحال جميع التظلمات مباشرةً إلى <strong>إدارة المراجعة الداخلية والامتثال التابعة لمجلس الأمناء</strong> بمعزل عن الفريق التنفيذي، مع التزام بالرد المسبَّب خلال <strong>14 يوماً</strong>.
        </p>

        <div className="mb-8 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4 text-xs leading-relaxed flex items-start gap-2.5">
          <ShieldAlertIcon className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-foreground mb-1">حماية المبلّغين ومجانية الخدمة 100%</p>
            <p className="text-muted-foreground">
              جميع خدمات مَأوَى مجانية بالكامل. إذا طلب منك أي شخص أو مقاول أو وسيط أي مبلغ مالي أو عمولة مقابل إدراج طلبك أو تسريع الترميم، أبلغ فوراً عبر خيار «بلاغ نزاهة» أدناه (ويمكنك كتابة «مبلّغ سرّي» في خانة الاسم).
            </p>
          </div>
        </div>

        {receipt ? (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-6 space-y-3">
            <p className="flex items-center gap-2 font-bold text-emerald-700 text-lg">
              <CheckCircle2Icon className="h-5 w-5" /> تم تسجيل التظلّم / البلاغ بنجاح
            </p>
            <p className="text-sm">
              رقم المتابعة المرجعي: <span className="font-mono font-bold text-primary">{receipt.trackingCode}</span>
            </p>
            <p className="text-xs text-muted-foreground">
              الموعد الأقصى للرد المسبَّب من لجنة التظلمات والامتثال:{" "}
              <strong>{new Date(receipt.slaDue).toLocaleDateString("ar-EG")}</strong>. احتفظ برقم المتابعة للمراجعة.
            </p>
            <div className="pt-2 flex flex-wrap gap-3 text-sm">
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setForm({
                    applicant_name: "",
                    contact_phone: "",
                    contact_email: "",
                    grievance_type: "eligibility_appeal",
                    reference_code: "",
                    governorate: "",
                    details: "",
                  });
                }}
                className="rounded-lg border border-input bg-background px-4 py-2 font-medium hover:bg-accent"
              >
                تقديم بلاغ آخر
              </button>
              <Link to="/" className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">
                العودة للرئيسية
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              m.mutate();
            }}
            className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]"
          >
            <label className="block">
              <span className="mb-1 block text-sm font-medium">نوع التظلّم أو البلاغ *</span>
              <select
                value={form.grievance_type}
                onChange={(e) => set("grievance_type", e.target.value)}
                className={inp}
              >
                {GRIEVANCE_TYPES.map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">الاسم (أو «مبلّغ سرّي») *</span>
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.applicant_name}
                  onChange={(e) => set("applicant_name", e.target.value)}
                  placeholder="الاسم الكامل أو مبلّغ سرّي"
                  className={inp}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">المحافظة / المركز</span>
                <input
                  maxLength={80}
                  value={form.governorate}
                  onChange={(e) => set("governorate", e.target.value)}
                  placeholder="مثال: المنيا — سمالوط"
                  className={inp}
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">هاتف للتواصل بالرد (اختياري)</span>
                <input
                  maxLength={30}
                  value={form.contact_phone}
                  onChange={(e) => set("contact_phone", e.target.value)}
                  className={inp}
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">بريد إلكتروني للرد المكتوب (اختياري)</span>
                <input
                  type="email"
                  maxLength={200}
                  value={form.contact_email}
                  onChange={(e) => set("contact_email", e.target.value)}
                  className={inp}
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">رقم الطلب أو المشروع المرتبط (إن وُجد)</span>
              <input
                maxLength={60}
                value={form.reference_code}
                onChange={(e) => set("reference_code", e.target.value)}
                placeholder="مثال: أول 8 أحرف من رقم الطلب"
                className={inp}
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">تفاصيل التظلّم أو الوقائع *</span>
              <textarea
                required
                minLength={20}
                maxLength={4000}
                rows={5}
                value={form.details}
                onChange={(e) => set("details", e.target.value)}
                placeholder="اشرح الوقائع والتواريخ بوضوح ليتمكن فريق الامتثال والمراجعة الداخلية من فحصها بموضوعية..."
                className={inp}
              />
            </label>

            <button
              type="submit"
              disabled={m.isPending}
              className="w-full rounded-lg bg-primary py-3 font-bold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {m.isPending ? "جارٍ القيد..." : "إرسال التظلّم إلى لجنة الامتثال المستقلة"}
            </button>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

const inp = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";
