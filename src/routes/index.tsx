import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { HeartHandshakeIcon, ShieldCheckIcon, HomeIcon, GlobeIcon, ArrowLeftIcon, SparklesIcon } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getTransparencyStats, listActiveCampaigns } from "@/lib/campaigns.functions";
import { listStories, listPartners } from "@/lib/content.functions";
import { HowWeWorkSteps } from "@/components/how-we-work-steps";
import { HomeStore } from "@/components/home-store";
import { BrandLogo } from "@/components/brand-logo";
import { AdequateHousing } from "@/components/adequate-housing";

function HeroCta({ to, title, body, primary }: { to: "/apply" | "/donate" | "/campaigns" | "/csr"; title: string; body: string; primary?: boolean }) {
  return (
    <Link to={to} className={`group rounded-2xl border p-5 transition-shadow hover:shadow-[var(--shadow-elevated)] ${primary ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 font-bold">
        <span className="min-w-0">{title}</span> <ArrowLeftIcon className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-1" />
      </div>
      <p className={`mt-1 text-sm ${primary ? "opacity-90" : "text-muted-foreground"}`}>{body}</p>
    </Link>
  );
}

const statsQO = queryOptions({ queryKey: ["transparency-stats"], queryFn: () => getTransparencyStats() });
const campQO = queryOptions({ queryKey: ["campaigns", "active"], queryFn: () => listActiveCampaigns() });
const storiesQO = queryOptions({ queryKey: ["stories"], queryFn: () => listStories() });
const partnersQO = queryOptions({ queryKey: ["partners"], queryFn: () => listPartners() });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "مؤسسة مَأوَى | منصة الإسكان الإنساني — السكن حق" },
      { name: "description", content: "مؤسسة مَأوَى، منصة الإسكان الإنساني. لأن السكن المناسب حق لكل إنسان: من تقييم الاحتياج إلى بناء وترميم سكن آمن يحفظ الكرامة." },
      { property: "og:title", content: "مؤسسة مَأوَى — السكن حق، والكرامة أساس" },
      { property: "og:description", content: "منصة الإسكان الإنساني: نربط الاحتياج بالحل والتمويل والتنفيذ من أجل سكن مناسب." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(statsQO),
      context.queryClient.ensureQueryData(campQO),
      context.queryClient.ensureQueryData(storiesQO),
      context.queryClient.ensureQueryData(partnersQO),
    ]);
  },
  component: HomePage,
});

function HomePage() {
  const { data: stats } = useSuspenseQuery(statsQO);
  const { data: campRes } = useSuspenseQuery(campQO);
  const { data: stories } = useSuspenseQuery(storiesQO);
  const { data: partners } = useSuspenseQuery(partnersQO);

  const featured = campRes.data.slice(0, 3);
  const topStories = stories.slice(0, 2);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border" style={{ background: "var(--gradient-sand)" }}>
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-8 sm:gap-10 sm:py-16 md:grid-cols-[1.3fr_1fr] md:py-24">
            <div className="min-w-0 text-center md:text-start">
              <span className="mb-5 inline-flex max-w-full items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                <SparklesIcon className="h-3.5 w-3.5 shrink-0" /> <span className="min-w-0">منصة الإسكان الإنساني · <bdi>Humanitarian Housing Platform</bdi></span>
              </span>
              <h1 className="text-4xl font-black leading-tight text-primary md:text-6xl">
                السكن حق،<br /><span className="text-secondary">والكرامة أساس.</span>
              </h1>
              <p className="mt-4 text-base font-bold text-primary">مؤسسة مَأوَى · حيث يبدأ الأمان</p>
              <p className="mt-6 max-w-xl text-lg text-foreground/80 md:mx-0 mx-auto">
                لكل إنسان بيت آمن يحفظ صحته وخصوصيته وكرامته. نربط الأسر المحتاجة بالداعمين والشركاء لتحويل هذا الحق إلى حلول سكنية مناسبة، بخطوات واضحة ومراجعة بشرية.
              </p>
            </div>
            <div className="brand-sanctuary mx-auto flex w-full max-w-sm flex-col items-center justify-center gap-5 px-6 py-9 sm:py-14">
              <BrandLogo large />
              <div className="h-px w-12 bg-secondary/60" />
              <p className="text-center text-sm font-semibold text-primary">بيت آمن. حياة كريمة. أثر يدوم.</p>
              <span className="text-xs tracking-[0.2em] text-muted-foreground" dir="ltr">MA'WA · HUMANITARIAN HOUSING</span>
            </div>
          </div>
          <div className="mx-auto grid max-w-6xl gap-3 px-4 pb-14 sm:grid-cols-2 lg:grid-cols-4">
            <HeroCta to="/apply" title="اطلب مساعدة سكنية" body="مساعدة مجانية للأسر المستحقة، بخصوصية تامة." primary />
            <HeroCta to="/donate" title="ساهم في مأوى" body="تبرّع لمشروع أو بند محدد." />
            <HeroCta to="/campaigns" title="استكشف المشروعات" body="تابع المشاريع ومراحل تنفيذها." />
            <HeroCta to="/csr" title="كن شريكًا" body="للشركات والمقاولين والمؤسسات." />
          </div>
        </section>

        {/* Live stats */}
        <section className="mx-auto max-w-6xl px-4 -mt-10 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-card rounded-2xl p-6 shadow-[var(--shadow-elevated)] border border-border">
            <Stat label="حملة نشطة" value={stats.totalCampaigns} />
            <Stat label="مشروع مكتمل" value={stats.completed} />
            <Stat label="إجمالي المُجمّع" value={`${Math.round(stats.totalRaised).toLocaleString("en-US")} ج.م`} />
            <Stat label="تبرعات مسجّلة" value={stats.totalDonations} />
          </div>
          <p className="mt-3 text-center text-xs text-muted-foreground">الأرقام مقوّمة بالجنيه المصري وتُحسب مباشرة من قاعدة البيانات، وليست بيانات تسويقية.</p>
        </section>

        <div className="mt-14"><AdequateHousing /></div>

        <HomeStore />

        {/* Featured campaigns */}
        {featured.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 py-16">
            <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:justify-between">
              <h2 className="text-2xl md:text-3xl font-bold">حملات تحتاج دعمك الآن</h2>
              <Link to="/campaigns" className="text-primary text-sm font-semibold hover:underline inline-flex items-center gap-1">كل الحملات <ArrowLeftIcon className="h-4 w-4" /></Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {featured.map((c) => {
                const pct = Math.min(100, Math.round((Number(c.raised_amount) / Math.max(1, Number(c.goal_amount))) * 100));
                return (
                  <Link key={c.id} to="/campaigns/$slug" params={{ slug: c.slug }} className="group rounded-2xl border border-border bg-card overflow-hidden shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
                    {c.cover_image_url ? (
                      <img src={c.cover_image_url} alt={c.title} className="h-40 w-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                    ) : (<div className="h-40 w-full bg-gradient-to-br from-primary/20 to-secondary/20" />)}
                    <div className="p-5">
                      <h3 className="font-bold mb-2 group-hover:text-primary">{c.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{c.summary}</p>
                      <div className="h-2 rounded-full bg-muted overflow-hidden mb-2">
                        <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-primary">{Math.round(Number(c.raised_amount)).toLocaleString("en")} {c.currency}</span>
                        <span className="text-muted-foreground">{pct}%</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* How we work */}
        <section className="mx-auto max-w-6xl px-4 pb-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-3">كيف نعمل؟</h2>
          <p className="text-center text-sm text-muted-foreground mb-10 max-w-2xl mx-auto">
            ست مراحل واضحة من لحظة الطلب حتى تسليم المأوى وتوثيق الأثر.
          </p>
          <HowWeWorkSteps />
          <div className="mt-8 flex flex-wrap justify-center gap-6">
            <Link to="/how-we-work" className="text-primary text-sm font-semibold hover:underline inline-flex items-center gap-1">
              تفاصيل كيف نعمل <ArrowLeftIcon className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
            </Link>
            <Link to="/distribution" className="text-primary text-sm font-semibold hover:underline inline-flex items-center gap-1">
              أين تذهب تبرعاتك؟ <ArrowLeftIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Pillars */}
        <section className="bg-muted/30 border-y border-border">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">أعمدة العمل</h2>
            <div className="grid gap-6 md:grid-cols-3">
              <Pillar icon={HomeIcon} title="بناء وترميم" body="مشاريع سكنية موثّقة بمقاولين معتمدين، مع تقارير مصوّرة لكل مرحلة." />
              <Pillar icon={HeartHandshakeIcon} title="كفالة إيجار" body="دعم شهري للأسر المتعففة بعد تحقق شرعي واجتماعي دقيق." />
              <Pillar icon={GlobeIcon} title="إغاثة كوارث" body="استجابة سريعة للمناطق المنكوبة عبر شركاء محليين معتمدين." />
            </div>
          </div>
        </section>

        {/* Stories preview */}
        {topStories.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 py-16">
            <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:justify-between">
              <h2 className="text-2xl md:text-3xl font-bold">قصص من الميدان</h2>
              <Link to="/stories" className="text-primary text-sm font-semibold hover:underline inline-flex items-center gap-1">كل القصص <ArrowLeftIcon className="h-4 w-4" /></Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {topStories.map((s) => (
                <article key={s.id} className="rounded-2xl border border-border bg-card overflow-hidden">
                  {(s.before_image_url || s.after_image_url) && (
                    <div className="grid grid-cols-2 gap-1">
                      {s.before_image_url && <img src={s.before_image_url} alt="قبل" className="h-40 w-full object-cover" loading="lazy" />}
                      {s.after_image_url && <img src={s.after_image_url} alt="بعد" className="h-40 w-full object-cover" loading="lazy" />}
                    </div>
                  )}
                  <div className="p-5">
                    <h3 className="font-bold mb-1">{s.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-3">{s.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Partners strip */}
        {partners.length > 0 && (
          <section className="bg-muted/30 border-y border-border">
            <div className="mx-auto max-w-6xl px-4 py-10">
              <p className="text-center text-sm text-muted-foreground mb-6">شركاؤنا في الأثر</p>
              <div className="flex flex-wrap items-center justify-center gap-8 opacity-80">
                {partners.map((p) => (
                  <div key={p.id} className="text-sm font-semibold">{p.name}</div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Trust */}
        <section className="mx-auto max-w-6xl px-4 py-16 grid gap-6 md:grid-cols-3 text-center">
          <TrustItem icon={ShieldCheckIcon} title="شفافية كاملة" body="سجل تبرعات علني، تقارير مصروفات، ومستندات موردين." />
          <TrustItem icon={ShieldCheckIcon} title="حوكمة شرعية" body="إشراف من هيئة شرعية مستقلة (قيد التوثيق العلني)." />
          <TrustItem icon={ShieldCheckIcon} title="حماية البيانات" body="بيانات المستفيدين محمية بسياسات وصول صارمة (RLS)." />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="text-center"><div className="text-2xl md:text-3xl font-black text-primary">{value}</div><div className="mt-1 text-xs md:text-sm text-muted-foreground">{label}</div></div>;
}
function Pillar({ icon: Icon, title, body }: { icon: any; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4"><Icon className="h-6 w-6" /></div>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}
function TrustItem({ icon: Icon, title, body }: { icon: any; title: string; body: string }) {
  return <div><Icon className="mx-auto h-8 w-8 text-primary mb-3" /><div className="font-semibold mb-1">{title}</div><p className="text-sm text-muted-foreground">{body}</p></div>;
}
