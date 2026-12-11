import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Building2, Heart, MessageCircle, Moon, PawPrint, Sparkles, Sun, User } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import Onboarding from "@/components/Onboarding";

const nav = [
  { to: "/", key: "nav.discover", Icon: Sparkles },
  { to: "/saved", key: "nav.saved", Icon: Heart },
  { to: "/shelters", key: "nav.shelters", Icon: Building2 },
  { to: "/chat", key: "nav.shadow", Icon: MessageCircle },
  { to: "/profile", key: "nav.profile", Icon: User },
];

export default function AppLayout({ children }) {
  const { t, lang, setLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-lg">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 lg:gap-4">
          <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground sm:h-9 sm:w-9">
              <PawPrint className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate whitespace-nowrap font-heading text-[13px] font-semibold tracking-tight text-foreground sm:text-[14px] lg:text-[15px]">
                {t("brand")}
              </span>
              <span className="block truncate whitespace-nowrap text-[9px] uppercase tracking-[0.1em] text-muted-foreground sm:text-[9.5px] lg:text-[10.5px] lg:tracking-[0.14em]">
                {t("city")}
              </span>
            </span>
          </Link>

          <nav className="hidden shrink-0 items-center gap-0.5 md:flex">
            {nav.map(({ to, key }) => (
              <Link
                key={to}
                to={to}
                className={`whitespace-nowrap rounded-full px-2 py-2 text-[12px] transition lg:px-3.5 lg:text-sm ${
                  isActive(to)
                    ? "bg-secondary font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t(key)}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              to="/alerts"
              aria-label={t("nav.alerts")}
              title={t("nav.alerts")}
              className={`flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card transition hover:text-foreground sm:h-8 sm:w-8 ${
                isActive("/alerts") ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Bell className="h-[15px] w-[15px]" />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t(isDark ? "theme.toLight" : "theme.toDark")}
              title={t(isDark ? "theme.toLight" : "theme.toDark")}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition hover:text-foreground sm:h-8 sm:w-8"
            >
              {isDark ? <Sun className="h-[15px] w-[15px]" /> : <Moon className="h-[15px] w-[15px]" />}
            </button>

            <div className="flex items-center gap-0.5 rounded-full border border-border bg-card p-0.5 text-[11px] font-semibold sm:gap-1 sm:p-1 sm:text-xs">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-full px-2 py-1 transition sm:px-2.5 sm:py-1.5 ${
                  lang === "en" ? "bg-foreground text-background" : "text-muted-foreground"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("he")}
                className={`rounded-full px-2 py-1 transition sm:px-2.5 sm:py-1.5 ${
                  lang === "he" ? "bg-foreground text-background" : "text-muted-foreground"
                }`}
              >
                עב
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-5 sm:px-6 sm:pb-16 sm:pt-8">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-around px-1 py-1">
          {nav.map(({ to, key, Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10.5px] transition ${
                isActive(to) ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={isActive(to) ? 2.3 : 1.8} />
              <span className="max-w-full truncate">{t(key)}</span>
            </Link>
          ))}
        </div>
      </nav>

      <Onboarding />
    </div>
  );
}