import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { listActiveCampaigns } from "@/lib/campaigns.functions";
import { MapPinIcon } from "lucide-react";

const qo = queryOptions({ queryKey: ["campaigns", "active"], queryFn: () => listActiveCampaigns() });

export const Route = createFileRoute("/campaigns")({
  head: () => ({
    meta: [
      { title: "الحملات — سَكَن كريم" },
      { name: "description", content: "استعرض الحملات النشطة والمكتملة على منصة سَكَن كريم." },
      { property: "og:title", content: "الحملات — سَكَن كريم" },
      { property: "og:description", content: "حملات بناء وترميم وكفالة إيجار وإغاثة معتمدة." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(qo),
  component: CampaignsPage,
});

function CampaignsPage() {
  const { data: res } = useSuspenseQuery(qo);
  const campaigns = res.data;
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-black text-primary mb-2">الحملات</h1>
        <p className="text-muted-foreground mb-8">فقط الحملات المعتمدة والمنشورة تظهر هنا.</p>
        {campaigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center">
            <p className="text-lg font-semibold mb-2">لا توجد حملات منشورة حالياً</p>
            <p className="text-sm text-muted-foreground">سيتم عرض الحملات هنا فور اعتمادها من فريق المراجعة. لا نعرض بيانات وهمية.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((c) => (
              <article key={c.id} className="rounded-2xl border border-border bg-card overflow-hidden shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow">
                {c.cover_image_url ? (
                  <img src={c.cover_image_url} alt={c.title} className="h-40 w-full object-cover" loading="lazy" width={600} height={240} />
                ) : (
                  <div className="h-40 w-full bg-gradient-to-br from-primary/20 to-secondary/20" />
                )}
                <div className="p-5">
                  <h3 className="font-bold text-lg mb-1">{c.title}</h3>
                  {(c.country || c.city) && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      {[c.city, c.country].filter(Boolean).join(" — ")}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{c.summary}</p>
                  <Progress raised={Number(c.raised_amount)} goal={Number(c.goal_amount)} currency={c.currency} />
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

function Progress({ raised, goal, currency }: { raised: number; goal: number; currency: string }) {
  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;
  return (
    <div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs">
        <span className="font-semibold text-primary">{raised.toLocaleString("en")} {currency}</span>
        <span className="text-muted-foreground">من {goal.toLocaleString("en")} {currency}</span>
      </div>
    </div>
  );
}
