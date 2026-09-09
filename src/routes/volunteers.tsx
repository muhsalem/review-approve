import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Toaster, toast } from "sonner";
import { HandHeartIcon, CheckCircle2Icon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { submitVolunteer } from "@/lib/community.functions";

const SKILLS = [
  "زيارات ميدانية والتحقق من الحالات",
  "أعمال بناء وترميم",
  "سباكة وكهرباء",
  "نقل أثاث ولوجستيات",
  "دعم نفسي واجتماعي",
  "تصوير وتوثيق الحالات",
  "تسويق رقمي وجمع تبرعات",
  "برمجة وتحليل بيانات",
  "استشارات هندسية أو قانونية",
];

const AVAILABILITY = ["يوم في الأسبوع", "يومان في الأسبوع", "عطلات نهاية الأسبوع", "عن بُعد فقط", "حسب الحاجة"];

export const Route = createFileRoute("/volunteers")({
  head: () => ({
    meta: [
      { title: "تطوّع معنا — سَكَن كريم" },
      { name: "description", content: "سجّل كمتطوع في سَكَن كريم: زيارات ميدانية، ترميم، نقل أثاث، دعم نفسي، تصوير حالات، وبرمجة." },
      { property: "og:title", content: "تطوّع معنا — سَكَن كريم" },
      { property: "og:description", content: "انضم لفريق المتطوعين وساهم في تأمين مسكن آمن لأسرة محتاجة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VolunteersPage,
});

function VolunteersPage() {
  const submit = useServerFn(submitVolunteer);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      await submit({
        data: {
          full_name: String(fd.get("full_name") ?? ""),
          email: String(fd.get("email") ?? ""),
          phone: (fd.get("phone") as string) || undefined,
          governorate: (fd.get("governorate") as string) || undefined,
          skill: String(fd.get("skill") ?? ""),
          availability: (fd.get("availability") as string) || undefined,
          notes: (fd.get("notes") as string) || undefined,
        },
      });
      setDone(true);
      toast.success("تم استلام طلب التطوع، سنتواصل معك قريباً.");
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
          <HandHeartIcon className="h-7 w-7" /> تطوّع معنا
        </h1>
        <p className="mt-2 text-muted-foreground">
          كل أسرة تحصل على مسكن آمن وراءها متطوعون: من يزور الحالة، من يرمّم، من ينقل الأثاث، ومن يوثّق الأثر.
          سجّل بياناتك ويتواصل معك فريق التنسيق حسب مهارتك ومحافظتك.
        </p>

        {done ? (
          <div className="mt-8 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-6">
            <p className="flex items-center gap-2 font-bold text-emerald-700">
              <CheckCircle2Icon className="h-5 w-5" /> تم تسجيل طلب تطوعك بنجاح
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              يظهر عدد المتطوعين مباشرة في <Link to="/impact" className="text-primary underline">لوحة البيانات</Link>.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Field name="full_name" label="الاسم الكامل" required />
              <Field name="email" label="البريد الإلكتروني" type="email" required />
              <Field name="phone" label="رقم الهاتف (اختياري)" />
              <Field name="governorate" label="المحافظة (اختياري)" />
              <Select name="skill" label="مجال التطوع" options={SKILLS} required />
              <Select name="availability" label="مدى التفرّغ" options={AVAILABILITY} />
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">نبذة أو خبرات سابقة (اختياري)</span>
              <textarea name="notes" rows={4} maxLength={1000} className="w-full rounded-lg border border-input bg-background px-3 py-2" />
            </label>
            <button disabled={busy} className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
              {busy ? "جارِ الإرسال..." : "سجّل كمتطوع"}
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

function Select({ name, label, options, required }: { name: string; label: string; options: string[]; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <select name={name} required={required} defaultValue="" className="w-full rounded-lg border border-input bg-background px-3 py-2">
        <option value="" disabled={required}>اختر…</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
