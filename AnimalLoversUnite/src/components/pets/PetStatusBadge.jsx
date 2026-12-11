import { useLanguage } from "@/lib/i18n";

const styles = {
  available: "bg-accent text-accent-foreground",
  in_foster: "bg-amber-500 text-white",
  adopted: "bg-muted text-muted-foreground",
};

// Shows where a pet is in its journey: Available, In foster or Adopted.
export default function PetStatusBadge({ status, className = "" }) {
  const { t } = useLanguage();
  const key = styles[status] ? status : "available";

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] shadow-sm ${styles[key]} ${className}`}
    >
      {t(`status.${key}`)}
    </span>
  );
}