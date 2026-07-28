import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { HeartHandshakeIcon, ShieldCheckIcon, HomeIcon, GlobeIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getTransparencyStats } from "@/lib/campaigns.functions";

const statsQO = queryOptions({
  queryKey: ["transparency-stats"],
  queryFn: () => getTransparencyStats(),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "سَكَن كريم — منصة تكافلية عالمية للسكن الكريم" },
      { name: "description", content: "منصة تكافلية عالمية للتبرع لمشاريع بناء وترميم المنازل، كفالة إيجار الأسر المتعففة، وإغاثة المتضررين — بشفافية كاملة." },
      { property: "og:title", content: "سَكَن كريم — منصة تكافلية عالمية" },
      { property: "og:description", content: "تبرع لبناء سكن كريم للأسر المحتاجة حول العالم بشفافية وحوكمة." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(statsQO),
  component: HomePage,
});

function HomePage() {
  const { data: stats } = useSuspenseQuery(statsQO);
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section
          className="relative overflow-hidden text-primary-foreground"
          style={{ background: "var(--gradient-hero)" }}
        >
          <div className="mx-auto max-w-6xl px-4 py-20 md:py-28 text-center">
            <h1 className="text-4xl md:text-6xl font-black leading-tight">
              سَكَن كريم لكل أسرة<br />في كل بقعة
            </h1>
            <p className="mt-6 text-lg md:text-xl opacity-90 max-w-2xl mx-auto">
              منصة تكافلية عالمية لبناء وترميم المنازل، كفالة الإيجار، وإغاثة المتضررين.
              كل ريال يذهب لمستفيد موثّق، بتقارير علنية.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/campaigns" className="rounded-lg bg-background text-primary px-6 py-3 font-bold hover:bg-background/90 transition">
                استعرض الحملات
              </Link>
              <Link to="/apply" className="rounded-lg border border-primary-foreground/40 px-6 py-3 font-semibold hover:bg-primary-foreground/10 transition">
                تقديم طلب مساعدة
              </Link>
            </div>
          </div>
        </section>

        {/* Live stats — real data only */}
        <section className="mx-auto max-w-6xl px-4 -mt-10 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-card rounded-2xl p-6 shadow-[var(--shadow-elevated)] border border-border">
            <Stat label="حملة نشطة" value={stats.totalCampaigns} />
            <Stat label="مشروع مكتمل" value={stats.completed} />
            <Stat label="إجمالي المُجمّع" value={`${Math.round(stats.totalRaised).toLocaleString("en")} $`} />
            <Stat label="تبرعات مسجّلة" value={stats.totalDonations} />
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            الأرقام تُحسب مباشرة من قاعدة البيانات، وليست بيانات تسويقية.
          </p>
        </section>

        {/* Pillars */}
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">أعمدة العمل</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <Pillar icon={HomeIcon} title="بناء وترميم" body="مشاريع سكنية موثّقة بمقاولين معتمدين، مع تقارير مصوّرة لكل مرحلة." />
            <Pillar icon={HeartHandshakeIcon} title="كفالة إيجار" body="دعم شهري للأسر المتعففة بعد تحقق شرعي واجتماعي دقيق." />
            <Pillar icon={GlobeIcon} title="إغاثة كوارث" body="استجابة سريعة للمناطق المنكوبة عبر شركاء محليين معتمدين." />
          </div>
        </section>

        {/* Trust */}
        <section className="bg-muted/40 border-y border-border">
          <div className="mx-auto max-w-6xl px-4 py-14 grid gap-6 md:grid-cols-3 text-center">
            <TrustItem icon={ShieldCheckIcon} title="شفافية كاملة" body="سجل تبرعات علني، تقارير مصروفات، ومستندات موردين." />
            <TrustItem icon={ShieldCheckIcon} title="حوكمة شرعية" body="إشراف من هيئة شرعية مستقلة (قيد التوثيق العلني)." />
            <TrustItem icon={ShieldCheckIcon} title="حماية البيانات" body="بيانات المستفيدين محمية بسياسات وصول صارمة (RLS)." />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="text-center">
      <div className="text-2xl md:text-3xl font-black text-primary">{value}</div>
      <div className="mt-1 text-xs md:text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function Pillar({ icon: Icon, title, body }: { icon: any; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

function TrustItem({ icon: Icon, title, body }: { icon: any; title: string; body: string }) {
  return (
    <div>
      <Icon className="mx-auto h-8 w-8 text-primary mb-3" />
      <div className="font-semibold mb-1">{title}</div>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
