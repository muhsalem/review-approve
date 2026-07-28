import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSession } from "@/hooks/use-session";
import { listMyApplications, listMyDonations, getMyRoles } from "@/lib/admin.functions";
import { ShieldIcon } from "lucide-react";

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

function Dashboard() {
  const { user } = useSession();
  const { data: roles } = useSuspenseQuery(rolesQO);
  const { data: apps } = useSuspenseQuery(appsQO);
  const { data: dons } = useSuspenseQuery(donsQO);
  const isAdmin = roles.includes("admin");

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
                <li key={a.id} className="rounded-xl border border-border bg-card p-4 flex justify-between items-center">
                  <div>
                    <div className="font-medium">{a.need_type} — {a.full_name}</div>
                    <div className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString("ar")}</div>
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{a.status}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">تعهداتي بالتبرع</h2>
          {dons.length === 0 ? (
            <p className="text-sm text-muted-foreground">لا يوجد تعهدات مسجّلة.</p>
          ) : (
            <ul className="space-y-2">
              {dons.map((d) => (
                <li key={d.id} className="rounded-xl border border-border bg-card p-4 flex justify-between items-center">
                  <div>
                    <div className="font-medium">{Number(d.amount).toLocaleString("en")} {d.currency}</div>
                    <div className="text-xs text-muted-foreground">{new Date(d.created_at).toLocaleDateString("ar")}</div>
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{d.status}</span>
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
