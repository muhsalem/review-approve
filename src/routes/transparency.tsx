import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { ShieldCheckIcon, ScaleIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getTransparencyStats, getPublicDonationFeed } from "@/lib/campaigns.functions";
import { currencyLabelAr } from "@/lib/currency";

const statsQO = queryOptions({ queryKey: ["transparency-stats"], queryFn: () => getTransparencyStats() });
const feedQO = queryOptions({ queryKey: ["donation-feed"], queryFn: () => getPublicDonationFeed() });

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title: "الشفافية والحوكمة — مؤسسة مَأوَى" },
      { name: "description", content: "لوحة شفافية علنية مقوّمة بالجنيه المصري، وفصل الأوعية المالية الشرعية، وضوابط رقابة المقاولين ومنع تضارب المصالح." },
      { property: "og:title", content: "الشفافية والحوكمة — مَأوَى" },
      { property: "og:description", content: "سجل تبرعات علني وأرقام مباشرة من قاعدة بيانات المنصة بالجنيه المصري." },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(statsQO), context.queryClient.ensureQueryData(feedQO)]);
  },
  component: TransparencyPage,
});

const FUNDS = [
  { name: "1. وعاء الزكاة الشرعية", rule: "مفصول حسابياً وبنكياً؛ يُصرف حصراً للفقراء والمساكين وغارمي الإيجار وفق شرط التمليك أو توكيل ترميم ملك الفقير." },
  { name: "2. وعاء الصدقات العامة", rule: "يموّل الحالات الحرجة التي لا تكتمل أوراق ملكيتها الرسمية وصندوق الإيواء الطارئ (72 ساعة) وفجوات التكميل." },
  { name: "3. وعاء الصدقة الجارية", rule: "يُخصَّص للأعمال المعمرة: الأسقف المعزولة، وصلات المياه والصرف، الحمامات الصحية، وتجهيزات الإتاحة لذوي الإعاقة." },
  { name: "4. وعاء شراكات الشركات (CSR)", rule: "مقيد بعقود مشروعات أو مربعات سكنية محددة بتقارير إنجاز هندسية وفواتير ضريبية إلكترونية." },
  { name: "5. وعاء الوقف والصيانة", rule: "يُحفظ أصله في أوعية إسلامية منخفضة المخاطر ويوجَّه عائده لصندوق الصيانة الدورية واستدامة التشغيل." },
];

function TransparencyPage() {
  const { data: stats } = useSuspenseQuery(statsQO);
  const { data: feed } = useSuspenseQuery(feedQO);
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-10 w-full">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">الشفافية والحوكمة</h1>
        <p className="text-muted-foreground mb-8">أرقام مقوّمة بالجنيه المصري تُقرأ مباشرة من قاعدة البيانات، مع فصل محاسبي للأوعية الخمسة.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard label="حملات نشطة أو مكتملة" value={stats.totalCampaigns} />
          <StatCard label="مشاريع مكتملة" value={stats.completed} />
          <StatCard label="إجمالي المُجمّع (مقوّم بالجنيه)" value={`${Math.round(stats.totalRaised).toLocaleString("en-US")} ج.م`} />
          <StatCard label="تبرعات ناجحة" value={stats.totalDonations} />
        </div>

        <h2 className="text-xl font-bold mb-4">آخر التبرعات الموثّقة</h2>
        {feed.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-10 text-center text-sm text-muted-foreground">
            لم يتم تسجيل أي تبرع محصَّل بعد. عند بدء التحصيل الرسمي ستظهر العمليات هنا مباشرةً (لا نعرض أي بيانات مركّبة أو تسويقية).
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card divide-y divide-border">
            {feed.map((d) => (
              <div key={d.id} className="px-5 py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold">{d.display_name ?? "فاعل خير"}</div>
                  <div className="text-xs text-muted-foreground">{d.campaign_title}</div>
                  {d.message && <div className="mt-1 text-sm italic text-muted-foreground">"{d.message}"</div>}
                </div>
                <div className="text-primary font-bold whitespace-nowrap">
                  {Number(d.amount).toLocaleString("en-US")} {currencyLabelAr(d.currency)}
                </div>
              </div>
            ))}
          </div>
        )}

        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShieldCheckIcon className="h-5 w-5 text-primary" /> نظام فصل الأوعية المالية الخمسة
          </h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {FUNDS.map((f) => (
              <article key={f.name} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-bold text-sm text-primary mb-1.5">{f.name}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{f.rule}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-muted/30 p-6">
            <h3 className="font-bold mb-2">الضوابط الرقابية والهندسية الملزمة</h3>
            <ul className="text-sm text-muted-foreground list-disc pr-5 space-y-1.5">
              <li>حظر التعاقد مع أي شركة مقاولات أو توريد يرتبط بها عضو مجلس أمناء أو موظف حتى الدرجة الرابعة.</li>
              <li>صرف مستخلصات المقاولين على 4 دفعات مرحلية مع احتجاز <strong>10% ضمان صيانة لمدة 12 شهراً</strong>.</li>
              <li>حماية بيانات الأسر ومُلّاك الوحدات الشاغرة بسياسات وصول صارمة وفق القانون 151 لسنة 2020.</li>
              <li>سقف مستهدف للمصروفات الإدارية والتشغيلية بين 8.5% و12% (أقل بكثير من السقف القانوني 20% بالقانون 149/2019).</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-muted/30 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-bold mb-2">وثائق الحوكمة والامتثال القانوني</h3>
              <ul className="text-sm text-muted-foreground list-disc pr-5 space-y-1.5">
                <li>شهادة القيد بوزارة التضامن الاجتماعي وترخيص جمع المال (القانون 149 لسنة 2019) — قيد الاستخراج الرسمي قبل فتح بوابة التحصيل.</li>
                <li>القوائم المالية السنوية المدققة من مراقب حسابات خارجي معتمد — تُنشر خلال 90 يوماً من ختام السنة المالية.</li>
                <li>تقرير المراجعة الشرعية لوعاء الزكاة وتقرير الفحص الهندسي المستقل لعينة المشروعات.</li>
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">لا نعرض شارات أو أرقام لا نستطيع إثباتها بمستند رسمي موقّع.</p>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-3 text-xs">
              <Link to="/distribution" className="font-semibold text-primary hover:underline">تتبّع مسار التبرعات ←</Link>
              <Link to="/grievances" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                <ScaleIcon className="h-3.5 w-3.5" /> بوابة التظلمات وبلاغات النزاهة ←
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 text-center shadow-[var(--shadow-soft)]">
      <div className="text-2xl md:text-3xl font-black text-primary">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
