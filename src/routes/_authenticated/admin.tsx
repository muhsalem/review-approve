import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ShieldIcon } from "lucide-react";

// _authenticated is already ssr:false; here we additionally check admin role
// client-side. Server functions re-check role on every mutation.
export const Route = createFileRoute("/_authenticated/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) throw redirect({ to: "/auth" });
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userRes.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (error || !data) throw redirect({ to: "/dashboard" });
  },
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="border-b border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center gap-4">
          <div className="flex items-center gap-2 font-bold text-primary">
            <ShieldIcon className="h-5 w-5" /> لوحة الإدارة
          </div>
          <nav className="flex gap-1 text-sm flex-wrap">
            <AdminLink to="/admin">الحملات</AdminLink>
            <AdminLink to="/admin/applications">الطلبات</AdminLink>
            <AdminLink to="/admin/incoming">التبرعات والاستفسارات</AdminLink>
            <AdminLink to="/admin/vacancies">الوحدات الشاغرة</AdminLink>
            <AdminLink to="/admin/partners">المقاولون والشركاء</AdminLink>
            <AdminLink to="/admin/resources">توزيع الموارد</AdminLink>
            <AdminLink to="/admin/analytics">المؤشرات</AdminLink>
            <AdminLink to="/admin/new-campaign">حملة جديدة</AdminLink>
          </nav>
        </div>
      </div>
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8"><Outlet /></main>
      <SiteFooter />
    </div>
  );
}

function AdminLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded-md px-3 py-1.5 text-foreground/80 hover:bg-accent"
      activeOptions={{ exact: true }}
      activeProps={{ className: "rounded-md px-3 py-1.5 font-semibold text-primary bg-accent" }}
    >
      {children}
    </Link>
  );
}
