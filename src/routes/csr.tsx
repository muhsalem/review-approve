import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Toaster, toast } from "sonner";
import { Building2Icon, CheckCircle2Icon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { submitCsrPartnership } from "@/lib/community.functions";

const TYPES = [
  "رعاية برنامج كامل (ترميم / إيجار آمن / بيت العروسة)",
  "تبنّي عدد محدد من الأسر",
  "تبرع عيني (مواد بناء / أثاث / أجهزة)",
  "تطوّع الموظفين",
  "توفير وحدات سكنية أو وقف عقاري",
  "دعم تقني أو لوجستي",
];

export const Route = createFileRoute("/csr")({
  head: () => ({
    meta: [
      { title: "شراكات الشركات والمسؤولية المجتمعية — سَكَن كريم" },
      { name: "description", content: "اربط برنامج المسؤولية المجتمعية لشركتك بأثر سكني قابل للقياس: رعاية برامج، تبنّي أسر، تبرع عيني، أو تطوّع الموظفين." },
      { property: "og:title", content: "شراكات الشركات — سَكَن كريم" },
      { property: "og:description", content: "شراكات CSR بأثر سكني موثّق وتقارير دورية شفافة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CsrPage,
});

function CsrPage() {
  const submit = useServerFn(submitCsrPartnership);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const budget = fd.get("estimated_budget");
      await submit({
        data: {
          company_name: String(fd.get("company_name") ?? ""),
          contact_name: String(fd.get("contact_name") ?? ""),
          email: String(fd.get("email") ?? ""),
          phone: (fd.get("phone") as string) || undefined,
          partnership_type: String(fd.get("partnership_type") ?? ""),
          estimated_budget: budget ? Number(budget) : undefined,
          currency: String(fd.get("currency") || "EGP"),
          message: (fd.get("message") as string) || undefined,
        },
      });
      setDone(true);
      toast.success("تم استلام طلب الشراكة، سيتواصل معك فريق الشراكات.");
    } catch (err: any) {
      toast.error(err?.message ?? "تعذّر إرسال الطلب");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <Toaster richColors position="top-center" />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-10">
        <h1 className="flex items-center gap-2 text-3xl font-black text-primary">
          <Building2Icon className="h-7 w-7" /> شراكات الشركات (CSR)
        </h1>
        <p className="mt-2 text-muted-foreground">
          حوّل ميزانية المسؤولية المجتمعية إلى أثر سكني قابل للقياس: كل شراكة تُربط ببرنامج محدد وأسر محددة،
          مع تقرير دوري بعدد الأسر ونسبة الإنجاز ومؤشر الأمن السكني قبل التدخل وبعده.
        </p>

        <ul className="mt-6 grid gap-3 sm:grid-cols-3 text-sm">
          {["أثر موثّق لكل جنيه", "تقارير دورية وشفافية كاملة", "إشراك موظفيك في التنفيذ"].map((t) => (
            <li key={t} className="rounded-xl border border-border bg-card p-4 font-medium">{t}</li>
          ))}
        </ul>

        {done ? (
          <div className="mt-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-6">
            <p className="flex items-center gap-2 font-bold text-emerald-700">
              <CheckCircle2Icon className="h-5 w-5" /> تم تسجيل طلب الشراكة
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              تظهر الشراكات ضمن مؤشرات <Link to="/impact" className="text-primary underline">لوحة البيانات</Link>.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Field name="company_name" label="اسم الشركة" required />
              <Field name="contact_name" label="مسؤول التواصل" required />
              <Field name="email" label="البريد الإلكتروني" type="email" required />
              <Field name="phone" label="رقم الهاتف (اختياري)" />
              <label className="block md:col-span-2">
                <span className="mb-1 block text-sm font-medium">نوع الشراكة</span>
                <select name="partnership_type" required defaultValue="" className="w-full rounded-lg border border-input bg-background px-3 py-2">
                  <option value="" disabled>اختر…</option>
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
              <Field name="estimated_budget" label="الميزانية التقديرية (اختياري)" type="number" />
              <label className="block">
                <span className="mb-1 block text-sm font-medium">العملة</span>
                <select name="currency" defaultValue="EGP" className="w-full rounded-lg border border-input bg-background px-3 py-2">
                  {["EGP", "USD", "SAR", "AED"].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">تفاصيل إضافية (اختياري)</span>
              <textarea name="message" rows={4} maxLength={2000} className="w-full rounded-lg border border-input bg-background px-3 py-2" />
            </label>
            <button disabled={busy} className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
              {busy ? "جارِ الإرسال..." : "أرسل طلب الشراكة"}
            </button>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Field({ name, label, type = "text", required }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input name={name} type={type} required={required} className="w-full rounded-lg border border-input bg-background px-3 py-2" />
    </label>
  );
}
