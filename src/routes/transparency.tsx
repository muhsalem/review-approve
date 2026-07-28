import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getTransparencyStats, getPublicDonationFeed } from "@/lib/campaigns.functions";

const statsQO = queryOptions({ queryKey: ["transparency-stats"], queryFn: () => getTransparencyStats() });
const feedQO = queryOptions({ queryKey: ["donation-feed"], queryFn: () => getPublicDonationFeed() });

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title: "الشفافية — سَكَن كريم" },
      { name: "description", content: "لوحة شفافية علنية: إجمالي التبرعات، سجل التبرعات الأخير، والحملات المكتملة." },
      { property: "og:title", content: "الشفافية — سَكَن كريم" },
      { property: "og:description", content: "سجل تبرعات علني وأرقام مباشرة من قاعدة بيانات المنصة." },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(statsQO), context.queryClient.ensureQueryData(feedQO)]);
  },
  component: TransparencyPage,
});

function TransparencyPage() {
  const { data: stats } = useSuspenseQuery(statsQO);
  const { data: feed } = useSuspenseQuery(feedQO);
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">الشفافية</h1>
        <p className="text-muted-foreground mb-8">أرقام مباشرة من قاعدة البيانات، وسجل تبرعات علني.</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard label="حملات نشطة أو مكتملة" value={stats.totalCampaigns} />
          <StatCard label="مشاريع مكتملة" value={stats.completed} />
          <StatCard label="إجمالي المُجمّع" value={`${Math.round(stats.totalRaised).toLocaleString("en")} $`} />
          <StatCard label="تبرعات ناجحة" value={stats.totalDonations} />
        </div>

        <h2 className="text-xl font-bold mb-4">آخر التبرعات</h2>
        {feed.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-10 text-center text-sm text-muted-foreground">
            لم يتم تسجيل أي تبرع بعد. عند بدء استقبال التبرعات ستظهر هنا مباشرة (بدون بيانات مركّبة).
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card divide-y divide-border">
            {feed.map((d) => (
              <div key={d.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold">{d.display_name ?? "متبرع كريم"}</div>
                  <div className="text-xs text-muted-foreground">{d.campaign_title}</div>
                  {d.message && <div className="mt-1 text-sm italic text-muted-foreground">"{d.message}"</div>}
                </div>
                <div className="text-primary font-bold whitespace-nowrap">
                  {Number(d.amount).toLocaleString("en")} {d.currency}
                </div>
              </div>
            ))}
          </div>
        )}

        <section className="mt-12 rounded-2xl border border-border bg-muted/30 p-6">
          <h3 className="font-bold mb-2">وثائق الحوكمة</h3>
          <ul className="text-sm text-muted-foreground list-disc pr-5 space-y-1">
            <li>تقرير مالي سنوي مُدقّق — قيد التعيين.</li>
            <li>وثائق هيئة شرعية مستقلة — قيد التوثيق.</li>
            <li>اعتمادات موردين ومقاولين — تُنشر لكل مشروع فور اعتماده.</li>
          </ul>
          <p className="mt-3 text-xs">لا نعرض شارات أو أرقام لا نستطيع إثباتها بمستند.</p>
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
