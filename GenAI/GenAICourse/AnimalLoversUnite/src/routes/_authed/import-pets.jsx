import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { importPets } from "@/lib/server-fns";
import { MAX_ROWS, readPetRows, templateCsv } from "@/lib/petCsv";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import FileField from "@/components/import/FileField";
import ImportPreview from "@/components/import/ImportPreview";

export const Route = createFileRoute("/_authed/import-pets")({
  head: () => ({
    meta: [
      { title: "Import pet listings · Animal Lovers Unite" },
      { name: "description", content: "Bulk-load animals from a spreadsheet into Animal Lovers Unite." },
    ],
  }),
  component: ImportPetsPage,
});

function ImportPetsPage() {
  const { t } = useLanguage();
  const { user } = Route.useRouteContext();
  const runImport = useServerFn(importPets);

  const [rows, setRows] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [csvName, setCsvName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const photoFiles = useMemo(
    () => new Map(photos.map((file) => [file.name.toLowerCase(), file])),
    [photos],
  );

  // A row that relies on a photo file needs that file to be chosen.
  const prepared = useMemo(
    () =>
      rows.map((row) => {
        if (row.errors.length || row.data.photo_url) return row;
        if (photoFiles.has((row.photoFile || "").toLowerCase())) return row;
        return { ...row, errors: [{ field: "photo", key: "import.err.photo" }] };
      }),
    [rows, photoFiles],
  );

  const ready = prepared.filter((row) => row.errors.length === 0);

  const chooseCsv = async ([file]) => {
    const text = await file.text();
    setRows(readPetRows(text).slice(0, MAX_ROWS));
    setCsvName(file.name);
    setResult(null);
    setError(null);
  };

  const downloadTemplate = () => {
    const url = URL.createObjectURL(new Blob([templateCsv()], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "pet-listings-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importNow = async () => {
    if (!ready.length || busy) return;
    setBusy(true);
    setError(null);

    try {
      const uploaded = await Promise.all(
        ready.map(async (row) => {
          if (row.data.photo_url) return row.data.photo_url;
          const { file_url } = await base44.integrations.Core.UploadPublicFile({
            file: photoFiles.get(row.photoFile.toLowerCase()),
          });
          return file_url;
        }),
      );

      const payload = ready.map((row, index) => ({ ...row.data, photo_url: uploaded[index] }));
      const response = await runImport({ data: { rows: payload } });

      setResult({ created: response.created, skipped: rows.length - payload.length });
      setRows([]);
      setPhotos([]);
      setCsvName("");
    } catch {
      setError(t("import.error"));
    } finally {
      setBusy(false);
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-border bg-card p-6 text-center">
        <h1 className="font-heading text-xl text-foreground">{t("import.admin.title")}</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">{t("import.admin.body")}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <h1 className="font-heading text-2xl text-foreground">{t("import.title")}</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">{t("import.subtitle")}</p>
      </div>

      <div className="rounded-3xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-foreground">{t("import.template")}</span>
          <Button type="button" variant="outline" onClick={downloadTemplate} className="rounded-full">
            <Download className="h-4 w-4" />
            CSV
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">{t("import.template.hint")}</p>

        <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("import.values.title")}</p>
          <p dir="ltr">{t("import.values.species")}</p>
          <p dir="ltr">{t("import.values.availability")}</p>
          <p dir="ltr">{t("import.values.status")}</p>
          <p dir="ltr">{t("import.values.traits")}</p>
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-border bg-card p-4">
        <FileField
          label={t("import.csv.label")}
          hint={t("import.csv.hint")}
          accept=".csv,text/csv"
          summary={csvName}
          onFiles={chooseCsv}
        />
        <FileField
          label={t("import.photos.label")}
          hint={t("import.photos.hint")}
          accept="image/*"
          multiple
          summary={photos.length ? t("import.photos.count", { n: photos.length }) : ""}
          onFiles={setPhotos}
        />
        <p className="text-[11px] text-muted-foreground">{t("import.photos.note")}</p>
      </div>

      {prepared.length ? <ImportPreview rows={prepared} /> : <p className="text-xs text-muted-foreground">{t("import.empty")}</p>}

      {error ? <p className="text-xs font-semibold text-destructive">{error}</p> : null}

      {prepared.length ? (
        <Button
          type="button"
          onClick={importNow}
          disabled={!ready.length || busy}
          className="w-full rounded-full"
        >
          {t(busy ? "import.working" : "import.action", { n: ready.length })}
        </Button>
      ) : null}

      {result ? (
        <div className="rounded-3xl border border-accent/40 bg-accent/10 p-4">
          <p className="text-sm font-semibold text-foreground">{t("import.done", { n: result.created })}</p>
          {result.skipped ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{t("import.done.skipped", { n: result.skipped })}</p>
          ) : null}
          <Link to="/" className="mt-2 inline-block text-xs font-semibold text-primary underline-offset-4 hover:underline">
            {t("import.done.cta")}
          </Link>
        </div>
      ) : null}
    </div>
  );
}