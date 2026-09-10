import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BarChart3Icon, UsersIcon, HeartHandshakeIcon, HomeIcon, MegaphoneIcon,
  AlertTriangleIcon, RefreshCwIcon, CheckCircle2Icon,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getImpactStats } from "@/lib/vacancies.functions";

export const Route = createFileRoute("/impact")({
  head: () => ({
    meta: [
      { title: "لوحة البيانات — مؤشرات سَكَن كريم" },
      { name: "description", content: "لوحة بيانات حيّة: عدد المستفيدين، التبرعات، الوحدات الشاغرة، والحملات — محدّثة تلقائياً من قاعدة بيانات المنصة." },
      { property: "og:title", content: "لوحة البيانات — مؤشرات سَكَن كريم" },
      { property: "og:description", content: "أرقام المنصة الحيّة: المستفيدون، التبرعات، الوحدات الشاغرة، والحملات." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ImpactPage,
});

const num = (v: unknown) => Number(v ?? 0).toLocaleString("en");
const money = (v: unknown, c = "EGP") => `${Number(v ?? 0).toLocaleString("en")} ${c}`;

function ImpactPage() {
  const fn = useServerFn(getImpactStats);
  const q = useQuery({
    queryKey: ["impact-stats"],
    queryFn: () => fn(),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });

  const s: any = q.data?.data ?? null;
  const regions: any[] = (q.data?.regions ?? []) as any[];
  const pct = s && Number(s.campaigns_goal) > 0
    ? Math.min(100, Math.round((Number(s.campaigns_raised) / Number(s.campaigns_goal)) * 100))
    : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-black">
              <BarChart3Icon className="h-7 w-7 text-primary" /> لوحة البيانات
            </h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              أرقام حيّة تُقرأ مباشرة من قاعدة بيانات المنصة وتتحدّث تلقائياً كل دقيقة. كل الأرقام مجمّعة ولا تكشف أي بيانات شخصية للأسر.
            </p>
          </div>
          <button
            onClick={() => q.refetch()}
            disabled={q.isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"
          >
            <RefreshCwIcon className={`h-4 w-4 ${q.isFetching ? "animate-spin" : ""}`} />
            تحديث الآن
          </button>
        </div>

        {q.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-muted/40" />
            ))}
          </div>
        ) : q.data?.error || !s ? (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-5 text-sm">
            <AlertTriangleIcon className="mt-0.5 h-5 w-5 text-destructive" />
            <div>
              <p className="font-semibold">تعذّر تحميل المؤشرات حالياً.</p>
              <p className="text-muted-foreground">{q.data?.error ?? "حاول التحديث بعد قليل."}</p>
            </div>
          </div>
        ) : (
          <>
            <ZeroWatch s={s} />
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat icon={UsersIcon} label="الأسر المستفيدة" value={num(s.beneficiaries)}
                sub={`${num(s.approved_cases)} حالة معتمدة`} to="/apply" toLabel="تقديم طلب" />
              <Stat icon={HeartHandshakeIcon} label="إجمالي التبرعات" value={money(s.donations_total)}
                sub={`${num(s.donations_count)} تبرّع · ${num(s.donors_count)} متبرّع`} to="/donate" toLabel="تبرّع الآن" />
              <Stat icon={HomeIcon} label="الوحدات الشاغرة" value={num(s.vacancies_total)}
                sub={`${num(s.vacancies_matched)} وحدة تمت مطابقتها`} to="/vacancies" toLabel="سجّل وحدة" />
              <Stat icon={MegaphoneIcon} label="الحملات النشطة" value={num(s.campaigns_active)}
                sub={`${num(s.campaigns_completed)} حملة مكتملة`} to="/campaigns" toLabel="تصفّح الحملات" />
              <Stat icon={UsersIcon} label="المتطوعون المسجَّلون" value={num(s.volunteers_count)}
                sub="فرق ميدانية وترميم وتوثيق" to="/volunteers" toLabel="تطوّع معنا" />
              <Stat icon={HeartHandshakeIcon} label="شراكات الشركات" value={num(s.csr_count)}
                sub="طلبات شراكة مسؤولية مجتمعية" to="/csr" toLabel="اشترك كشركة" />
            </section>

            <section className="mt-6 grid gap-4 lg:grid-cols-3">
              <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-2">
                <h2 className="mb-1 font-bold">نسبة تحقيق أهداف الحملات</h2>
                <p className="mb-4 text-sm text-muted-foreground">
                  تم جمع {money(s.campaigns_raised)} من أصل هدف {money(s.campaigns_goal)}.
                </p>
                <div className="h-4 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-sm font-bold text-primary">{pct}%</p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-6">
                <h2 className="mb-1 flex items-center gap-2 font-bold">
                  <AlertTriangleIcon className="h-4 w-4 text-destructive" /> حالات حرجة وطارئة
                </h2>
                <p className="text-3xl font-black text-destructive">{num(s.emergency_cases)}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  أسر مصنّفة «طارئ» أو «حرج» على مؤشر سلامة السكن وتحتاج تدخلاً عاجلاً.
                </p>
              </div>
            </section>

            <section className="mt-6 rounded-2xl border border-border bg-card p-6">
              <h2 className="mb-4 font-bold">التوزيع حسب المحافظة</h2>
              {regions.length === 0 ? (
                <p className="text-sm text-muted-foreground">لا توجد بيانات إقليمية بعد.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="text-muted-foreground">
                      <tr className="border-b border-border">
                        <th className="py-2 font-medium">المحافظة</th>
                        <th className="py-2 font-medium">الأسر</th>
                        <th className="py-2 font-medium">متوسط مؤشر السكن</th>
                        <th className="py-2 font-medium">حالات حرجة</th>
                        <th className="py-2 font-medium">وحدات متاحة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {regions.map((r) => (
                        <tr key={r.governorate} className="border-b border-border/60 last:border-0">
                          <td className="py-2 font-medium">{r.governorate}</td>
                          <td className="py-2">{num(r.families)}</td>
                          <td className="py-2">{Number(r.avg_hsi ?? 0).toFixed(1)}</td>
                          <td className="py-2">{num(r.emergency_cases)}</td>
                          <td className="py-2">{num(r.vacancies)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <Link to="/map" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
                عرض خريطة الاحتياج التفصيلية ←
              </Link>
            </section>

            <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2Icon className="h-4 w-4 text-emerald-600" />
              آخر تحديث: {new Date(q.dataUpdatedAt).toLocaleString("ar-EG")}
            </p>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function ZeroWatch({ s }: { s: any }) {
  const allZero =
    Number(s.beneficiaries) === 0 &&
    Number(s.donations_count) === 0 &&
    Number(s.vacancies_total) === 0 &&
    Number(s.campaigns_active) === 0 &&
    Number(s.campaigns_completed) === 0 &&
    Number(s.volunteers_count) === 0 &&
    Number(s.csr_count) === 0;

  const [staleDays, setStaleDays] = useState<number | null>(null);
  useEffect(() => {
    const KEY = "impact_zero_since";
    if (!allZero) {
      localStorage.removeItem(KEY);
      setStaleDays(null);
      return;
    }
    const stored = localStorage.getItem(KEY);
    const since = stored ? Number(stored) : Date.now();
    if (!stored) localStorage.setItem(KEY, String(since));
    const serverSince = s.last_activity_at ? new Date(s.last_activity_at).getTime() : 0;
    const start = serverSince > 0 ? Math.min(since, serverSince) : since;
    setStaleDays(Math.floor((Date.now() - start) / 86400000));
  }, [allZero, s.last_activity_at]);

  if (!allZero) return null;
  const stale = (staleDays ?? 0) >= 7;

  return (
    <div className={`mb-6 rounded-2xl border p-5 ${stale ? "border-destructive/50 bg-destructive/5" : "border-amber-500/40 bg-amber-500/5"}`}>
      <p className="flex items-center gap-2 font-bold">
        <AlertTriangleIcon className={`h-5 w-5 ${stale ? "text-destructive" : "text-amber-600"}`} />
        {stale
          ? `تحذير: مؤشرات اللوحة ظلّت صفراً منذ أكثر من ${staleDays} يوماً`
          : "اللوحة لا تعرض أرقاماً بعد — لم يُسجَّل نشاط على المنصة"}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        الأرقام تُقرأ مباشرة من قاعدة البيانات، وبقاؤها صفراً يعني أن المنصة لم تستقبل بيانات فعلية بعد.
        خطوات تفعيل اللوحة:
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {[
          ["أنشئ حملة واعتمدها من لوحة الإدارة لتظهر ضمن الحملات النشطة.", "/campaigns"],
          ["استقبل أول طلب مساعدة مع استبيان مؤشر الأمن السكني.", "/apply"],
          ["سجّل أول وحدة سكنية شاغرة واعتمدها من فريق المراجعة.", "/vacancies"],
          ["فعّل مسار التبرع وسجّل أول تبرّع ناجح مرتبط بحملة.", "/donate"],
          ["افتح باب التطوع وشراكات الشركات لتوسيع قاعدة الداعمين.", "/volunteers"],
        ].map(([text, to]) => (
          <li key={to} className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground">• {text}</span>
            <Link to={to} className="font-semibold text-primary hover:underline">ابدأ من هنا ←</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub, to, toLabel }: {
  icon: any; label: string; value: string; sub: string; to: string; toLabel: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" /> {label}
      </div>
      <p className="text-2xl font-black">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
      <Link to={to} className="mt-3 inline-block text-xs font-semibold text-primary hover:underline">
        {toLabel} ←
      </Link>
    </div>
  );
}
