import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ClockIcon, CoinsIcon, CheckCircle2Icon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listPrograms } from "@/lib/cases.functions";
import { subprogramsFor, categoryLabelAr } from "@/lib/subprograms";

export const Route = createFileRoute("/programs/$code")({
  head: ({ params }) => ({
    meta: [
      { title: `برنامج ${params.code} — سَكَن كريم` },
      { name: "description", content: "تفاصيل البرنامج: البرامج الفرعية، سقف الدعم، مدة الاستجابة، وشروط التقديم." },
      { property: "og:title", content: `برنامج ${params.code} — سَكَن كريم` },
      { property: "og:description", content: "تفاصيل البرنامج وشروط التقديم وطرق الدعم." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => <Shell><p className="text-muted-foreground">تعذّر تحميل البرنامج.</p></Shell>,
  notFoundComponent: () => <Shell><p className="text-muted-foreground">البرنامج غير موجود.</p></Shell>,
  component: ProgramDetail,
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-12">{children}</main>
      <SiteFooter />
    </div>
  );
}

function ProgramDetail() {
  const { code } = Route.useParams();
  const fn = useServerFn(listPrograms);
  const q = useQuery({ queryKey: ["programs"], queryFn: () => fn() });
  const p = ((q.data ?? []) as any[]).find((x) => x.code === code);

  if (q.isLoading) return <Shell><p className="text-muted-foreground">جارٍ التحميل…</p></Shell>;
  if (!p) return <Shell><p className="text-muted-foreground">البرنامج غير موجود.</p></Shell>;

  const subs = subprogramsFor(p.category);

  return (
    <Shell>
      <Link to="/programs" className="text-sm text-primary hover:underline">← كل البرامج</Link>
      <div className="mt-3 mb-2 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-black text-primary">{p.name}</h1>
        <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium">{categoryLabelAr(p.category)}</span>
      </div>
      {p.description && <p className="text-muted-foreground mb-6">{p.description}</p>}

      <dl className="mb-8 flex flex-wrap gap-6 text-sm text-muted-foreground">
        <div className="inline-flex items-center gap-1.5">
          <CoinsIcon className="h-4 w-4" />
          سقف الدعم: {p.max_grant_amount ? `${Number(p.max_grant_amount).toLocaleString("en")} ${p.currency}` : "حسب دراسة الحالة"}
        </div>
        <div className="inline-flex items-center gap-1.5">
          <ClockIcon className="h-4 w-4" /> مدة الاستجابة المستهدفة: {p.sla_days} يوماً
        </div>
      </dl>

      <h2 className="mb-3 text-xl font-bold">البرامج الفرعية</h2>
      <ul className="mb-8 grid gap-3 sm:grid-cols-2">
        {subs.map((s) => (
          <li key={s.key} className="rounded-2xl border border-border bg-card p-5">
            <div className="font-semibold mb-1">{s.label}</div>
            <p className="text-sm text-muted-foreground">{s.hint}</p>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 text-xl font-bold">شروط التقديم</h2>
      <ul className="mb-8 space-y-2 text-sm">
        {[
          "أن يكون الاحتياج مطابقاً لفئة البرنامج (" + categoryLabelAr(p.category) + ").",
          "استكمال استبيان مؤشر الأمن السكني (HSI) كاملاً.",
          "قبول الزيارة الميدانية للتحقق من الحالة.",
          p.max_grant_amount ? `ألا يتجاوز المبلغ المطلوب سقف الدعم المعلن.` : "تحديد المبلغ المطلوب وفق دراسة الحالة.",
          "عدم وجود طلب قائم لنفس الأسرة في البرنامج ذاته.",
          "الأولوية تُمنح للدرجات الأعلى في مؤشر الأمن السكني.",
        ].map((t) => (
          <li key={t} className="flex items-start gap-2">
            <CheckCircle2Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span>{t}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        <Link to="/apply" className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          تقديم طلب لهذا البرنامج
        </Link>
        <Link to="/donate" className="rounded-lg border border-input px-5 py-2.5 text-sm font-semibold hover:bg-accent">
          تبرّع لهذا البرنامج
        </Link>
        <Link to="/solution" className="rounded-lg border border-input px-5 py-2.5 text-sm font-semibold hover:bg-accent">
          لست متأكداً؟ حدّد الحل الأنسب
        </Link>
      </div>
    </Shell>
  );
}
