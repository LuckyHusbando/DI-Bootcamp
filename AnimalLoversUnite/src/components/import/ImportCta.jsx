import { Link } from "@tanstack/react-router";
import { TableProperties } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function ImportCta() {
  const { t } = useLanguage();

  return (
    <Link
      to="/import-pets"
      className="mt-3 flex items-center gap-3 rounded-3xl border border-dashed border-border bg-card p-4 transition hover:border-foreground/30"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
        <TableProperties className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-foreground">{t("import.cta")}</span>
        <span className="block text-xs text-muted-foreground">{t("import.cta.hint")}</span>
      </span>
    </Link>
  );
}