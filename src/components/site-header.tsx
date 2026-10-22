import { Link } from "@tanstack/react-router";
import { HomeIcon, HeartHandshakeIcon, ShieldCheckIcon, LayoutDashboardIcon, LogOutIcon, LogInIcon, SparklesIcon, MenuIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { NotificationsBell } from "@/components/notifications-bell";
import logoIcon from "@/assets/mawa-logo-icon.png";
import { CartDrawer } from "@/components/cart-drawer";

const NAV = [
  { to: "/", label: "الرئيسية", icon: HomeIcon },
  { to: "/how-we-work", label: "كيف نعمل؟", icon: SparklesIcon },
  { to: "/campaigns", label: "الحملات", icon: HeartHandshakeIcon },
  { to: "/programs", label: "البرامج", icon: ShieldCheckIcon },
  { to: "/solution", label: "الحل الأنسب", icon: SparklesIcon },
  { to: "/vacancies", label: "وحدات شاغرة", icon: HomeIcon },
  { to: "/map", label: "خريطة الاحتياج", icon: ShieldCheckIcon },
  { to: "/stories", label: "قصص نجاح", icon: SparklesIcon },
  { to: "/donate", label: "تبرّع", icon: HeartHandshakeIcon },
  { to: "/store", label: "المتجر الخيري", icon: HeartHandshakeIcon },
  { to: "/zakat", label: "حاسبة الزكاة", icon: HeartHandshakeIcon },
  { to: "/apply", label: "طلب مساعدة", icon: HeartHandshakeIcon },
  { to: "/volunteers", label: "تطوّع", icon: HeartHandshakeIcon },
  { to: "/csr", label: "شراكات الشركات", icon: ShieldCheckIcon },
  { to: "/impact", label: "لوحة البيانات", icon: ShieldCheckIcon },
  { to: "/distribution", label: "أين تذهب تبرعاتك", icon: ShieldCheckIcon },
  { to: "/transparency", label: "الشفافية", icon: ShieldCheckIcon },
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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 gap-2">
        <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="مَأوَى — الرئيسية">
          <img src={logoIcon} alt="" width={36} height={36} className="h-9 w-9 object-contain" />
          <span className="hidden sm:flex flex-col leading-none">
            <span className="font-black text-lg text-primary">مَأوَى</span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground" dir="ltr">MA'WA</span>
          </span>
        </Link>
        <nav className="hidden xl:flex items-center gap-1 min-w-0">
          {NAV.slice(0, 7).map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-accent-foreground transition-colors"
              activeProps={{ className: "rounded-md px-3 py-2 text-sm font-semibold text-primary bg-accent" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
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
              <button onClick={signOut} aria-label="تسجيل الخروج" className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-accent">
                <LogOutIcon className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link to="/auth" className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
              <LogInIcon className="h-4 w-4" /> دخول
            </Link>
          )}
          <button onClick={() => setOpen((o) => !o)} className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent" aria-label="القائمة">
            {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border bg-background">
          <div className="mx-auto max-w-6xl px-4 py-2 flex flex-col">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium hover:bg-accent"
                activeProps={{ className: "rounded-md px-3 py-2.5 text-sm font-semibold text-primary bg-accent" }}
                activeOptions={{ exact: n.to === "/" }}>
                {n.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
