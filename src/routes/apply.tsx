import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSession } from "@/hooks/use-session";
import { submitApplication } from "@/lib/campaigns.functions";
import { listPrograms } from "@/lib/cases.functions";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Toaster, toast } from "sonner";

const schema = z.object({
  full_name: z.string().trim().min(2, "الاسم قصير جداً").max(120),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  household_size: z.coerce.number().int().min(1).max(50).optional(),
  program_id: z.string().uuid().optional(),
  need_type: z.enum(["build", "renovation", "rent_sponsorship", "disaster_relief", "islamic_finance", "other"]),
  requested_amount: z.coerce.number().min(0).max(10_000_000).optional(),
  situation: z.string().trim().min(20, "الرجاء تفصيل الحالة بما لا يقل عن 20 حرفاً").max(4000),
});

export const Route = createFileRoute("/apply")({
  head: () => ({
    meta: [
      { title: "طلب مساعدة — سَكَن كريم" },
      { name: "description", content: "قدّم طلبك للحصول على مساعدة سكنية موثّقة." },
      { property: "og:title", content: "طلب مساعدة — سَكَن كريم" },
      { property: "og:description", content: "بيانات محمية بسياسات وصول صارمة. المراجعة من فريق مؤهل." },
    ],
  }),
  component: ApplyPage,
});

function ApplyPage() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const submit = useServerFn(submitApplication);
  const { data: programs = [] } = useQuery({ queryKey: ["programs"], queryFn: () => listPrograms() });
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!user) {
    return (
      <PageShell>
        <div className="rounded-2xl border border-border bg-card p-8 text-center max-w-md mx-auto">
          <h1 className="text-xl font-bold mb-2">سجّل الدخول للمتابعة</h1>
          <p className="text-sm text-muted-foreground mb-4">لحماية بياناتك، يجب إنشاء حساب أولاً.</p>
          <Link to="/auth" className="inline-flex rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground">دخول / تسجيل</Link>
        </div>
      </PageShell>
    );
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData(e.currentTarget);
      const raw = {
        full_name: fd.get("full_name"),
        phone: fd.get("phone") || undefined,
        country: fd.get("country"),
        city: fd.get("city") || undefined,
        household_size: fd.get("household_size") ? Number(fd.get("household_size")) : undefined,
        program_id: fd.get("program_id") || undefined,
        need_type: fd.get("need_type"),
        requested_amount: fd.get("requested_amount") ? Number(fd.get("requested_amount")) : undefined,
        situation: fd.get("situation"),
      };
      const parsed = schema.parse(raw);
      const payload = { ...parsed, phone: parsed.phone || undefined, city: parsed.city || undefined, program_id: parsed.program_id || undefined };
      await submit({ data: payload });
      toast.success("تم استلام طلبك. سيتواصل معك فريق المراجعة.");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.errors?.[0]?.message ?? err.message ?? "خطأ في الإرسال");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell>
      <Toaster richColors position="top-center" />
      <h1 className="text-3xl font-black text-primary mb-2">طلب مساعدة</h1>
      <p className="text-sm text-muted-foreground mb-6">
        بياناتك محمية — فقط أنت وفريق المراجعة يمكنهم الاطلاع عليها.
      </p>
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
        <Row><Field name="full_name" label="الاسم الكامل" required /><Field name="phone" label="هاتف للتواصل (اختياري)" /></Row>
        <Row><Field name="country" label="الدولة" required /><Field name="city" label="المدينة (اختياري)" /></Row>
        <Row>
          <Field name="household_size" label="عدد أفراد الأسرة" type="number" />
          <label className="block">
            <span className="mb-1 block text-sm font-medium">نوع الاحتياج</span>
            <select name="need_type" required className="w-full rounded-lg border border-input bg-background px-3 py-2">
              <option value="build">بناء منزل</option>
              <option value="renovation">ترميم</option>
              <option value="rent_sponsorship">كفالة إيجار</option>
              <option value="disaster_relief">إغاثة كارثة</option>
              <option value="islamic_finance">تمويل إسلامي</option>
              <option value="other">أخرى</option>
            </select>
          </label>
        </Row>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">البرنامج المناسب (اختياري)</span>
          <select name="program_id" className="w-full rounded-lg border border-input bg-background px-3 py-2">
            <option value="">لا أعرف — حدّده فريق المراجعة</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-muted-foreground">
            استعرض <Link to="/programs" className="text-primary underline">تفاصيل البرامج</Link> قبل الاختيار.
          </span>
        </label>
        <Field name="requested_amount" label="المبلغ المطلوب (USD، اختياري)" type="number" />
        <label className="block">
          <span className="mb-1 block text-sm font-medium">اشرح حالتك</span>
          <textarea name="situation" required minLength={20} maxLength={4000} rows={6}
            className="w-full rounded-lg border border-input bg-background px-3 py-2" />
        </label>
        <button disabled={busy} type="submit"
          className="w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
          {busy ? "جارِ الإرسال..." : "إرسال الطلب"}
        </button>
      </form>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-2xl px-4 py-10 w-full">{children}</main>
      <SiteFooter />
    </div>
  );
}
function Row({ children }: { children: React.ReactNode }) { return <div className="grid gap-4 md:grid-cols-2">{children}</div>; }
function Field({ name, label, type = "text", required }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input name={name} type={type} required={required} className="w-full rounded-lg border border-input bg-background px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring" />
    </label>
  );
}
