import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSession } from "@/hooks/use-session";
import { listMyApplications, listMyDonations, getMyRoles } from "@/lib/admin.functions";
import { ShieldIcon } from "lucide-react";
import { bandInfo, stageLabel, type HsiBand } from "@/lib/hsi";

const rolesQO = queryOptions({ queryKey: ["me", "roles"], queryFn: () => getMyRoles() });
const appsQO = queryOptions({ queryKey: ["me", "applications"], queryFn: () => listMyApplications() });
const donsQO = queryOptions({ queryKey: ["me", "donations"], queryFn: () => listMyDonations() });

export const Route = createFileRoute("/_authenticated/dashboard")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "لوحتي — سَكَن كريم" },
      { name: "description", content: "متابعة تبرعاتي وطلباتي." },
      { property: "og:title", content: "لوحتي — سَكَن كريم" },
      { property: "og:description", content: "متابعة تبرعاتي وطلباتي." },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(rolesQO),
      context.queryClient.ensureQueryData(appsQO),
      context.queryClient.ensureQueryData(donsQO),
    ]);
  },
  component: Dashboard,
});

const STATUS_LABELS: Record<string, string> = {
  all: "كل الحالات",
  pending: "قيد الانتظار",
  succeeded: "مكتمل",
  failed: "فشل",
  refunded: "مُسترد",
};

function Dashboard() {
  const { user } = useSession();
  const { data: roles } = useSuspenseQuery(rolesQO);
  const { data: apps } = useSuspenseQuery(appsQO);
  const { data: dons } = useSuspenseQuery(donsQO);
  const isAdmin = roles.includes("admin");

  const [campaignFilter, setCampaignFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const campaignOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of dons) {
      const id = d.campaign_id ?? "none";
      const title = d.campaigns?.title ?? "بدون حملة";
      if (!map.has(id)) map.set(id, title);
    }
    return Array.from(map.entries());
  }, [dons]);

  const filtered = useMemo(() => {
    return dons.filter((d) => {
      const cid = d.campaign_id ?? "none";
      if (campaignFilter !== "all" && cid !== campaignFilter) return false;
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      return true;
    });
  }, [dons, campaignFilter, statusFilter]);

  const totals = useMemo(() => {
    const sum = (s: string) =>
      filtered.filter((d) => d.status === s).reduce((a, b) => a + Number(b.amount || 0), 0);
    return {
      count: filtered.length,
      succeeded: sum("succeeded"),
      pending: sum("pending"),
    };
  }, [filtered]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl px-4 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black text-primary mb-1">مرحباً {user?.email}</h1>
            <div className="text-xs text-muted-foreground">
              الأدوار: {roles.length ? roles.join(" · ") : "متبرع"}
            </div>
          </div>
          {isAdmin && (
            <Link to="/admin" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <ShieldIcon className="h-4 w-4" /> لوحة الإدارة
            </Link>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Link to="/apply" className="rounded-2xl border border-border bg-card p-6 hover:shadow-[var(--shadow-elevated)] transition-shadow">
            <div className="font-bold text-lg mb-1">تقديم طلب مساعدة</div>
            <p className="text-sm text-muted-foreground">قدّم طلبك ليصل لفريق المراجعة.</p>
          </Link>
          <Link to="/campaigns" className="rounded-2xl border border-border bg-card p-6 hover:shadow-[var(--shadow-elevated)] transition-shadow">
            <div className="font-bold text-lg mb-1">تبرع لحملة</div>
            <p className="text-sm text-muted-foreground">استعرض الحملات المعتمدة.</p>
          </Link>
        </div>

        <section>
          <h2 className="text-xl font-bold mb-3">طلباتي</h2>
          {apps.length === 0 ? (
            <p className="text-sm text-muted-foreground">لم تقدّم أي طلب حتى الآن.</p>
          ) : (
            <ul className="space-y-2">
              {apps.map((a) => (
                <li key={a.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div>
                      <div className="font-medium">{a.need_type} — {a.full_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(a.created_at).toLocaleDateString("ar")}
                        {a.programs?.name ? ` · ${a.programs.name}` : ""}
                      </div>
                    </div>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{a.status}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-accent px-2 py-0.5 font-medium">
                      المرحلة: {stageLabel(a.case_stage ?? "intake")}
                    </span>
                    {a.hsi_band ? (
                      <span className={`rounded-full px-2 py-0.5 font-medium ${bandInfo(a.hsi_band as HsiBand).className}`}>
                        أولوية {bandInfo(a.hsi_band as HsiBand).label}
                        {a.hsi_score != null ? ` · ${a.hsi_score}` : ""}
                      </span>
                    ) : (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-muted-foreground">
                        بانتظار تقييم مؤشر الأمن السكني
                      </span>
                    )}
                    {a.sla_due_at && (
                      <span className="text-muted-foreground">
                        موعد الاستجابة المستهدف: {new Date(a.sla_due_at).toLocaleDateString("ar")}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h2 className="text-xl font-bold">سجل تبرعاتي وتعهداتي</h2>
            <div className="text-xs text-muted-foreground">
              {totals.count} عملية · مكتمل: {totals.succeeded.toLocaleString("en")} · قيد الانتظار: {totals.pending.toLocaleString("en")}
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 mb-4">
            <div>
              <label className="block text-xs font-medium mb-1 text-muted-foreground">الحملة</label>
              <select
                value={campaignFilter}
                onChange={(e) => setCampaignFilter(e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="all">كل الحملات</option>
                {campaignOptions.map(([id, title]) => (
                  <option key={id} value={id}>{title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-muted-foreground">حالة الدفع</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {Object.entries(STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">لا توجد عمليات مطابقة للفلترة الحالية.</p>
          ) : (
            <ul className="space-y-2">
              {filtered.map((d) => (
                <li key={d.id} className="rounded-xl border border-border bg-card p-4 flex justify-between items-center gap-3">
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      {Number(d.amount).toLocaleString("en")} {d.currency}
                      {d.campaigns ? (
                        <span className="text-muted-foreground font-normal"> · </span>
                      ) : null}
                      {d.campaigns ? (
                        <Link to="/campaigns/$slug" params={{ slug: d.campaigns.slug }} className="text-primary hover:underline text-sm">
                          {d.campaigns.title}
                        </Link>
                      ) : null}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(d.created_at).toLocaleDateString("ar")}
                      {d.message ? ` · ${d.message}` : ""}
                    </div>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs whitespace-nowrap ${
                    d.status === "succeeded" ? "bg-primary/10 text-primary" :
                    d.status === "pending" ? "bg-muted text-foreground" :
                    d.status === "failed" ? "bg-destructive/10 text-destructive" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {STATUS_LABELS[d.status] ?? d.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
