import { Link } from "@tanstack/react-router";
import { HomeIcon, HeartHandshakeIcon, ShieldCheckIcon, LayoutDashboardIcon, LogOutIcon, LogInIcon } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/", label: "الرئيسية", icon: HomeIcon },
  { to: "/campaigns", label: "الحملات", icon: HeartHandshakeIcon },
  { to: "/apply", label: "طلب مساعدة", icon: HeartHandshakeIcon },
  { to: "/transparency", label: "الشفافية", icon: ShieldCheckIcon },
] as const;

export function SiteHeader() {
  const { user, loading } = useSession();

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-primary">
          <span aria-hidden className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">س</span>
          سَكَن كريم
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-accent hover:text-accent-foreground transition-colors"
              activeProps={{ className: "rounded-md px-3 py-2 text-sm font-semibold text-primary bg-accent" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {loading ? null : user ? (
            <>
              <Link
                to="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                <LayoutDashboardIcon className="h-4 w-4" /> لوحتي
              </Link>
              <button
                onClick={signOut}
                aria-label="تسجيل الخروج"
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-accent"
              >
                <LogOutIcon className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <LogInIcon className="h-4 w-4" /> دخول
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
