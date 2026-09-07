import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listPrograms } from "@/lib/cases.functions";
import { ClockIcon, CoinsIcon } from "lucide-react";

const programsQO = queryOptions({ queryKey: ["programs"], queryFn: () => listPrograms() });

const CATEGORY_LABELS: Record<string, string> = {
  build: "بناء",
  renovation: "ترميم",
  rent_sponsorship: "كفالة إيجار",
  disaster_relief: "إغاثة كارثة",
  islamic_finance: "تمويل إسلامي",
  other: "أخرى",
};

export const Route = createFileRoute("/programs")({
  head: () => ({
    meta: [
      { title: "برامج الدعم السكني — سَكَن كريم" },
      { name: "description", content: "تعرّف على برامج سَكَن كريم للدعم السكني: البناء، الترميم، كفالة الإيجار، الإغاثة العاجلة والتمويل الميسّر، وسقف الدعم ومدة الاستجابة لكل برنامج." },
      { property: "og:title", content: "برامج الدعم السكني — سَكَن كريم" },
      { property: "og:description", content: "برامج متخصصة لكل حالة سكنية، مع سقف دعم ومدة استجابة معلَنة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(programsQO),
  errorComponent: () => <Fallback msg="تعذّر تحميل البرامج حالياً." />,
  notFoundComponent: () => <Fallback msg="الصفحة غير موجودة." />,
  component: ProgramsPage,
});

function Fallback({ msg }: { msg: string }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-3xl px-4 py-16 text-center text-muted-foreground">{msg}</main>
      <SiteFooter />
    </div>
  );
}

function ProgramsPage() {
  const { data: programs } = useSuspenseQuery(programsQO);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl px-4 py-10 w-full">
        <h1 className="text-3xl font-black text-primary mb-2">برامج الدعم السكني</h1>
        <p className="text-sm text-muted-foreground mb-8 max-w-2xl">
          كل برنامج له معايير أهلية وسقف دعم ومدة استجابة معلَنة. يُوجَّه طلبك تلقائياً إلى البرنامج
          الأنسب بعد تقييم مؤشر الأمن السكني (HSI).
        </p>

        {programs.length === 0 ? (
          <p className="text-sm text-muted-foreground">لا توجد برامج منشورة حالياً.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {programs.map((p) => (
              <article key={p.id} className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h2 className="text-lg font-bold">{p.name}</h2>
                  <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium">
                    {CATEGORY_LABELS[p.category] ?? p.category}
                  </span>
                </div>
                {p.description && <p className="text-sm text-muted-foreground mb-4">{p.description}</p>}
                <dl className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <div className="inline-flex items-center gap-1.5">
                    <CoinsIcon className="h-4 w-4" aria-hidden />
                    <span>
                      سقف الدعم:{" "}
                      {p.max_grant_amount
                        ? `${Number(p.max_grant_amount).toLocaleString("en")} ${p.currency}`
                        : "حسب دراسة الحالة"}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <ClockIcon className="h-4 w-4" aria-hidden />
                    <span>مدة الاستجابة المستهدفة: {p.sla_days} يوماً</span>
                  </div>
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    to="/programs/$code"
                    params={{ code: p.code }}
                    className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                  >
                    تفاصيل البرنامج
                  </Link>
                  <Link
                    to="/apply"
                    className="inline-flex rounded-lg border border-input px-4 py-2 text-sm font-semibold hover:bg-accent"
                  >
                    تقديم طلب
                  </Link>
                  <Link
                    to="/donate"
                    className="inline-flex rounded-lg border border-input px-4 py-2 text-sm font-semibold hover:bg-accent"
                  >
                    تبرّع
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
