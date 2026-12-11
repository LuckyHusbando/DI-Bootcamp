import { Link } from "@tanstack/react-router";
import { PawPrint, Plus } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function AddPetCta() {
  const { t } = useLanguage();

  return (
    <Link
      to="/add-pet"
      className="mt-3 flex items-center gap-3 rounded-3xl border border-dashed border-primary/40 bg-primary/5 p-4 transition hover:border-primary"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Plus className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-foreground">{t("addpet.cta")}</span>
        <span className="block text-xs text-muted-foreground">{t("addpet.cta.hint")}</span>
      </span>
      <PawPrint className="ms-auto h-4 w-4 shrink-0 text-primary/60" />
    </Link>
  );
}