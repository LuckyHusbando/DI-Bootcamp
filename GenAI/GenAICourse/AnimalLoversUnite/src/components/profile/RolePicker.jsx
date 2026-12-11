import { useLanguage } from "@/lib/i18n";
import { profileRoles } from "@/data/profileRoles";

export default function RolePicker({ value, onChange }) {
  const { t } = useLanguage();

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {profileRoles.map(({ value: role, Icon, labelKey, descKey }) => {
        const selected = value === role;
        return (
          <button
            key={role}
            type="button"
            onClick={() => onChange(role)}
            aria-pressed={selected}
            className={`rounded-2xl border p-3 text-start transition ${
              selected ? "border-primary bg-primary/10" : "border-border bg-background hover:border-primary/40"
            }`}
          >
            <Icon className={`h-5 w-5 ${selected ? "text-primary" : "text-muted-foreground"}`} strokeWidth={1.9} />
            <span className="mt-2 block text-sm font-semibold text-foreground">{t(labelKey)}</span>
            <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{t(descKey)}</span>
          </button>
        );
      })}
    </div>
  );
}