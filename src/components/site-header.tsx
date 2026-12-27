import { Link } from "@tanstack/react-router";
import { LayoutDashboardIcon, LogOutIcon, LogInIcon, MenuIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { NotificationsBell } from "@/components/notifications-bell";
import { BrandLogo } from "@/components/brand-logo";
import { CartDrawer } from "@/components/cart-drawer";

const TOP_NAV = [
  { to: "/", label: "الرئيسية" },
  { to: "/programs", label: "البرامج" },
  { to: "/solution", label: "الحل الأنسب" },
  { to: "/campaigns", label: "الحملات" },
  { to: "/donate", label: "ساهم الآن" },
  { to: "/apply", label: "طلب مساعدة" },
  { to: "/transparency", label: "الشفافية" },
] as const;

const NAV_GROUPS = [
  {
    title: "البرامج والحلول السكنية",
    links: [
      { to: "/", label: "الرئيسية" },
      { to: "/how-we-work", label: "كيف نعمل؟ (6 مراحل)" },
      { to: "/programs", label: "برامج الدعم السكني" },
      { to: "/solution", label: "محرك اختيار الحل الأنسب" },
      { to: "/vacancies", label: "بنك الوحدات المستقلة الشاغرة" },
      { to: "/map", label: "خريطة الاحتياج السكني" },
    ],
  },
  {
    title: "ساهم وتبرّع",
    links: [
      { to: "/donate", label: "ساهم الآن (بدون اشتراط حساب)" },
      { to: "/campaigns", label: "الحملات المعتمدة" },
      { to: "/zakat", label: "حاسبة الزكاة الشرعية (ج.م)" },
      { to: "/store", label: "متجر مَأوَى الخيري" },
      { to: "/csr", label: "شراكات الشركات (CSR)" },
    ],
  },
  {
    title: "المستفيدون والمجتمع",
    links: [
      { to: "/apply", label: "طلب مساعدة سكنية (مجاناً)" },
      { to: "/volunteers", label: "تطوّع معنا" },
      { to: "/stories", label: "قصص الأثر الميداني" },
      { to: "/partners", label: "الشركاء" },
    ],
  },
  {
    title: "الشفافية والحوكمة والتظلمات",
    links: [
      { to: "/transparency", label: "لوحة الشفافية والأوعية الخمسة" },
      { to: "/distribution", label: "أين تذهب تبرعاتك؟" },
      { to: "/impact", label: "لوحة مؤشرات الأثر الحيّة" },
      { to: "/grievances", label: "بوابة التظلمات وبلاغات النزاهة" },
      { to: "/about", label: "عن المؤسسة والميثاق الهندسي" },
    ],
  },
] as const;

export function SiteHeader() {
  const { user, loading } = useSession();
  const [open, setOpen] = useState(false);

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 sm:flex sm:justify-between">
        <Link to="/" className="flex min-w-0 items-center gap-2" aria-label="مَأوَى — الرئيسية">
          <BrandLogo />
        </Link>
        <nav className="hidden xl:flex items-center gap-1 min-w-0" aria-label="التنقل الرئيسي">
          {TOP_NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-accent-foreground transition-colors"
              activeProps={{ className: "rounded-md px-2.5 py-2 text-sm font-semibold text-primary bg-accent" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <CartDrawer />
          {loading ? null : user ? (
            <>
              <NotificationsBell />
              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                <LayoutDashboardIcon className="h-4 w-4" /> لوحتي
              </Link>
              <Button variant="ghost" size="icon" onClick={signOut} aria-label="تسجيل الخروج" className="h-11 w-11">
                <LogOutIcon className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button asChild className="h-11 font-semibold">
              <Link to="/auth"><LogInIcon className="h-4 w-4" /> دخول</Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen((o) => !o)}
            onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
            className="h-11 w-11"
            aria-label="القائمة الكاملة"
            aria-expanded={open}
            aria-controls="site-navigation"
          >
            {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          id="site-navigation"
          aria-label="روابط المنصة المصنفة"
          onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-t border-border bg-background shadow-[var(--shadow-elevated)]"
        >
          <div className="mx-auto max-w-6xl px-4 py-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {NAV_GROUPS.map((g) => (
              <div key={g.title}>
                <div className="px-3 pb-2 text-xs font-bold text-secondary">{g.title}</div>
                <div className="flex flex-col">
                  {g.links.map((n) => (
                    <Link
                      key={n.to}
                      to={n.to}
                      onClick={() => setOpen(false)}
                      className="flex min-h-10 items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
                      activeProps={{ className: "flex min-h-10 items-center rounded-md px-3 py-2 text-sm font-semibold text-primary bg-accent" }}
                      activeOptions={{ exact: n.to === "/" }}
                    >
                      {n.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
