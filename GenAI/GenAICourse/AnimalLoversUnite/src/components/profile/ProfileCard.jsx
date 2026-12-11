import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { roleMeta } from "@/data/profileRoles";

export default function ProfileCard({ profile, onEdit }) {
  const { t } = useLanguage();
  const { Icon, labelKey, descKey, badge } = roleMeta(profile.user_type);
  const initial = (profile.full_name || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-xl text-primary">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-heading text-xl text-foreground">{profile.full_name}</h2>
          <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
          <span className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badge}`}>
            <Icon className="h-3.5 w-3.5" strokeWidth={2} /> {t(labelKey)}
          </span>
        </div>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">{t(descKey)}</p>
      <Button variant="outline" onClick={onEdit} className="mt-4 w-full rounded-full sm:w-auto">
        <Pencil className="me-2 h-4 w-4" /> {t("profile.edit")}
      </Button>
    </div>
  );
}