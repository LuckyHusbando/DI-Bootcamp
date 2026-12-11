import { useLanguage } from "@/lib/i18n";

// What the import found: how many animals are ready and what is wrong with the rest.
export default function ImportPreview({ rows }) {
  const { t } = useLanguage();
  const ready = rows.filter((row) => row.errors.length === 0);
  const broken = rows.filter((row) => row.errors.length > 0);

  return (
    <div className="rounded-3xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-heading text-lg text-foreground">{t("import.preview.title")}</span>
        <span className="text-xs font-semibold text-accent">{t("import.preview.ready", { n: ready.length })}</span>
        {broken.length ? (
          <span className="text-xs font-semibold text-destructive">
            {t("import.preview.problems", { n: broken.length })}
          </span>
        ) : null}
      </div>

      {broken.length ? (
        <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pe-1">
          {broken.map((row) => (
            <li key={row.rowNumber} className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{t("import.preview.row", { n: row.rowNumber })}</span>
              {" — "}
              {row.errors.map((error) => t(error.key, { field: error.field })).join(" · ")}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}