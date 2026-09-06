import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MapIcon, AlertTriangleIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getHousingNeedByRegion } from "@/lib/vacancies.functions";
import { categoryLabelAr } from "@/lib/subprograms";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "خريطة الاحتياج السكني — سَكَن كريم" },
      { name: "description", content: "خريطة الاحتياج السكني حسب المحافظة: عدد الأسر، شدة الاحتياج، الوحدات الشاغرة، ونوع التدخل الأنسب لكل منطقة." },
      { property: "og:title", content: "خريطة الاحتياج السكني — سَكَن كريم" },
      { property: "og:description", content: "من منصة تبرعات إلى منصة ذكاء سكني: أين الاحتياج وما التدخل الأنسب." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MapPage,
});

const INTERVENTION: Record<string, { label: string; to: string }> = {
  build: { label: "بناء وحدات جديدة", to: "/programs" },
  renovation: { label: "ترميم المساكن القائمة", to: "/programs" },
  rent_sponsorship: { label: "كفالة ودعم الإيجار", to: "/programs" },
  disaster_relief: { label: "إيواء طارئ وأثاث", to: "/programs" },
  islamic_finance: { label: "تمويل ميسّر وتمليك تدريجي", to: "/programs" },
  other: { label: "تدخل مركّب حسب دراسة الحالة", to: "/programs" },
};

function intensity(avg: number) {
  if (avg >= 70) return { label: "احتياج مرتفع", cls: "bg-destructive text-destructive-foreground" };
  if (avg >= 45) return { label: "احتياج متوسط", cls: "bg-amber-500 text-white" };
  return { label: "احتياج منخفض", cls: "bg-emerald-600 text-white" };
}

function MapPage() {
  const fn = useServerFn(getHousingNeedByRegion);
  const q = useQuery({ queryKey: ["housing-need-map"], queryFn: () => fn() });
  const rows = ((q.data as any)?.data ?? []) as any[];
  const maxFamilies = Math.max(1, ...rows.map((r) => r.families ?? 0));

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-10">
        <div className="flex items-center gap-3 mb-2">
          <MapIcon className="h-8 w-8 text-primary" />
          <h1 className="text-3xl md:text-4xl font-black text-primary">خريطة الاحتياج السكني</h1>
        </div>
        <p className="text-muted-foreground mb-8 max-w-2xl">
          بيانات مجمّعة ومجهولة الهوية من طلبات المساعدة والوحدات المسجّلة، تُظهر شدة الاحتياج في كل
          منطقة ونوع التدخل الأنسب لها — بدل توزيع عشوائي للموارد.
        </p>

        <div className="mb-6 flex flex-wrap gap-3 text-xs">
          <Legend cls="bg-destructive" label="احتياج مرتفع" />
          <Legend cls="bg-amber-500" label="احتياج متوسط" />
          <Legend cls="bg-emerald-600" label="احتياج منخفض" />
        </div>

        {q.isLoading ? (
          <p className="text-sm text-muted-foreground">جارٍ تحميل البيانات…</p>
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            لا توجد بيانات كافية بعد. تظهر الخريطة تلقائياً مع أول الطلبات والوحدات المسجّلة.
          </p>
        ) : (
          <ul className="space-y-3">
            {rows.map((r) => {
              const it = intensity(Number(r.avg_hsi ?? 0));
              const need = INTERVENTION[r.top_need] ?? INTERVENTION.other;
              return (
                <li key={r.governorate} className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <h2 className="font-bold text-lg">{r.governorate}</h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full px-2.5 py-0.5 font-semibold ${it.cls}`}>{it.label} · {r.avg_hsi}</span>
                      {r.emergency_cases > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-destructive">
                          <AlertTriangleIcon className="h-3 w-3" /> {r.emergency_cases} حالة حرجة
                        </span>
                      )}
                      <span className="rounded-full bg-muted px-2.5 py-0.5">{r.vacancies} وحدة شاغرة</span>
                    </div>
                  </div>
                  <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className={`h-full ${it.cls}`} style={{ width: `${Math.round((r.families / maxFamilies) * 100)}%` }} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-muted-foreground">
                      {r.families} أسرة · الاحتياج الأغلب: {categoryLabelAr(r.top_need)}
                    </span>
                    <span className="font-semibold text-primary">التدخل الأنسب: {need.label}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <Link to="/donate" className="rounded-md bg-primary px-3 py-1.5 font-semibold text-primary-foreground">ادعم هذه المنطقة</Link>
                    <Link to="/vacancies" className="rounded-md border border-input px-3 py-1.5 font-medium hover:bg-accent">وحدات شاغرة</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Legend({ cls, label }: { cls: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-3 w-3 rounded-sm ${cls}`} /> {label}
    </span>
  );
}
