import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "لوحتي — سَكَن كريم" },
      { name: "description", content: "لوحة تحكم المستخدم." },
      { property: "og:title", content: "لوحتي — سَكَن كريم" },
      { property: "og:description", content: "متابعة تبرعاتي وطلباتي." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useSession();
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-black text-primary mb-2">مرحباً {user?.email}</h1>
        <p className="text-muted-foreground mb-8">لوحة التحكم الأولية. المزيد من الأدوات (تاريخ التبرعات، حالة الطلبات، الإيصالات) ستُضاف قريباً.</p>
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
      </main>
      <SiteFooter />
    </div>
  );
}
