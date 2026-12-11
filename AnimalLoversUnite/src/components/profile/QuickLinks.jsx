import { Link } from "@tanstack/react-router";
import { Bell, Milestone } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const links = [
  { to: "/alerts", titleKey: "alerts.title", hintKey: "saved.alerts.hint", Icon: Bell },
  { to: "/fostering", titleKey: "fostering.title", hintKey: "fostering.subtitle", Icon: Milestone },
];

// The two pages a member comes back to: what is new, and their fostering log.
export default function QuickLinks() {
  const { t } = useLanguage();

  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {links.map(({ to, titleKey, hintKey, Icon }) => (
        <Link
          key={to}
          to={to}
          className="flex items-start gap-2.5 rounded-3xl border border-border/70 bg-card p-3.5 transition hover:border-primary/40"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-foreground">{t(titleKey)}</span>
            <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted-foreground">{t(hintKey)}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}