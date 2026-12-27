import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getDistributionFeed } from "@/lib/distribution.functions";
import { currencyLabelAr, toEGP } from "@/lib/currency";

const feedQO = queryOptions({
  queryKey: ["distribution-feed"],
  queryFn: () => getDistributionFeed(),
  refetchInterval: 60_000,
});

export const Route = createFileRoute("/distribution")({
  head: () => ({
    meta: [
      { title: "أين تذهب تبرعاتك؟ — مَأوَى" },
      { name: "description", content: "تتبّع مسار كل تبرع في منصة مَأوَى: من الاستلام وفصل وعاء الزكاة إلى الحجز للحالة ثم الصرف للمقاول/المالك والتوثيق الفاتوري." },
      { property: "og:title", content: "أين تذهب تبرعاتك؟ — مَأوَى" },
      { property: "og:description", content: "سجل علني لمسار التبرعات نحو الحالات السكنية، خطوة بخطوة بالجنيه المصري." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(feedQO),
  errorComponent: () => <Shell><p className="text-muted-foreground">تعذّر تحميل سجل التوزيع حالياً.</p></Shell>,
  component: DistributionPage,
});

const STEPS = [
  { t: "استلام التبرع", d: "يُسجَّل التبرع باسمه أو كفاعل خير، مع تحديد الوعاء والبرنامج والبرنامج الفرعي." },
  { t: "فصل الأوعية والزكاة", d: "تُقيَّد أموال الزكاة في وعاء منفصل وتُصرف حصراً وفق شرط التمليك أو سداد غُرم الإيجار." },
  { t: "ترتيب الحالات", d: "تُرتَّب الحالات بمؤشر الأمن السكني (HSI) وقواعد الخطر القاطع لا بترتيب الوصول." },
  { t: "الحجز للحالة", d: "يُحجز المبلغ لحالة محددة ويظهر هنا بحالة «محجوز»." },
  { t: "الصرف غير النقدي", d: "يُصرف للمقاول المعتمد أو المالك أو المورد مباشرة على دفعات مرحلية مع احتجاز 10% ضمان صيانة." },
  { t: "التوثيق الفاتوري والهندسي", d: "تُرفق الفواتير الضريبية وصور العناصر المعمارية قبل/بعد دون وجوه، وتتحول الحالة إلى «موثّق»." },
];

const ALLOC_LABEL: Record<string, string> = {
  reserved: "محجوز",
  disbursed: "مصروف",
  verified: "موثّق",
};
const BAND_LABEL: Record<string, string> = {
  emergency: "طوارئ",
  critical: "حرجة",
  high: "مرتفعة",
  medium: "متوسطة",
  low: "منخفضة",
};
const VAC_LABEL: Record<string, string> = {
  proposed: "مقترحة",
  accepted: "مقبولة",
  handover: "قيد التسليم",
  completed: "مكتملة",
  cancelled: "ملغاة",
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl px-4 py-10 w-full">{children}</main>
      <SiteFooter />
    </div>
  );
}

function DistributionPage() {
  const { data } = useSuspenseQuery(feedQO);
  const feed = data.feed as any[];
  const pipeline = data.pipeline as any[];

  const totalDonated = feed.reduce((s, r) => s + toEGP(r.amount, r.currency), 0);
  const totalAllocated = feed.reduce((s, r) => s + toEGP(r.allocated, r.currency), 0);
  const pct = totalDonated > 0 ? Math.round((totalAllocated / totalDonated) * 100) : 0;

  return (
    <Shell>
      <h1 className="text-3xl font-black text-primary mb-2">أين تذهب تبرعاتك؟</h1>
      <p className="text-sm text-muted-foreground mb-8 max-w-2xl">
        نوضّح هنا آلية توزيع التبرعات على الحالات خطوة بخطوة، مع سجل علني لكل تبرع ومساره مقوّماً بالجنيه المصري —
        بدون أي بيانات تكشف هوية الأسر المستفيدة.
      </p>

      <ol className="grid gap-4 md:grid-cols-3 mb-12">
        {STEPS.map((s, i) => (
          <li key={s.t} className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold mb-3">
              {i + 1}
            </span>
            <h2 className="font-bold mb-1">{s.t}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
          </li>
        ))}
      </ol>

      <div className="grid gap-4 sm:grid-cols-3 mb-10">
        <Kpi label="إجمالي التبرعات الموثّقة" value={`${Math.round(totalDonated).toLocaleString("en-US")} ج.م`} />
        <Kpi label="المبالغ المخصّصة لحالات" value={`${Math.round(totalAllocated).toLocaleString("en-US")} ج.م`} />
        <Kpi label="نسبة التخصيص" value={`${pct}%`} />
      </div>

      <h2 className="text-xl font-bold mb-4">سجل مسار التبرعات</h2>
      {feed.length === 0 ? (
        <p className="text-sm text-muted-foreground mb-12">
          لا توجد تبرعات مسجّلة بعد. كن أول من يفتح هذا السجل عبر{" "}
          <Link to="/donate" className="text-primary font-semibold hover:underline">صفحة التبرع</Link>.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border mb-12">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <Th>التاريخ</Th><Th>المتبرع</Th><Th>المبلغ</Th><Th>الحملة / البرنامج</Th>
                <Th>المخصّص</Th><Th>الحالة</Th><Th>المحافظة</Th><Th>أولوية الحالة</Th>
              </tr>
            </thead>
            <tbody>
              {feed.map((r) => (
                <tr key={`${r.donation_id}-${r.allocation_status ?? "none"}`} className="border-t border-border">
                  <Td>{r.donated_at ? new Date(r.donated_at).toLocaleDateString("ar-EG") : "—"}</Td>
                  <Td>{r.donor_label ?? "فاعل خير"}</Td>
                  <Td className="font-semibold">{Math.round(Number(r.amount ?? 0)).toLocaleString("en-US")} {currencyLabelAr(r.currency)}</Td>
                  <Td>{r.campaign_title ?? r.subprogram ?? "دعم عام"}</Td>
                  <Td>{r.allocated ? `${Math.round(Number(r.allocated)).toLocaleString("en-US")} ${currencyLabelAr(r.currency)}` : "—"}</Td>
                  <Td>{r.allocation_status ? (ALLOC_LABEL[r.allocation_status] ?? r.allocation_status) : "قيد التخصيص"}</Td>
                  <Td>{r.case_region ?? "—"}</Td>
                  <Td>{r.case_band ? (BAND_LABEL[r.case_band] ?? r.case_band) : "—"}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 className="text-xl font-bold mb-4">تقدّم الوحدات السكنية نحو الأسر</h2>
      {pipeline.length === 0 ? (
        <p className="text-sm text-muted-foreground">لا توجد وحدات مخصّصة بعد.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-5">
          {pipeline.map((p) => (
            <Kpi key={p.status} label={VAC_LABEL[p.status] ?? p.status} value={String(p.units)} />
          ))}
        </div>
      )}
    </Shell>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 text-center shadow-[var(--shadow-soft)]">
      <div className="text-2xl font-black text-primary">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-3 py-2 text-right font-medium whitespace-nowrap">{children}</th>;
}
function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-3 py-2 whitespace-nowrap ${className}`}>{children}</td>;
}
