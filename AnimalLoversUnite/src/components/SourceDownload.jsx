import { Code2, Download } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

// The project's public home. The archive link always serves the latest code on
// the default branch, so the download never goes stale.
const REPO_URL = "https://github.com/LuckyHusbando/AnimalLoversUnite";
const ARCHIVE_URL = `${REPO_URL}/archive/refs/heads/main.zip`;

export default function SourceDownload() {
  const { t } = useLanguage();

  return (
    <section className="mx-auto mt-10 w-full max-w-[420px] rounded-3xl border border-border bg-card px-5 py-5 text-center sm:mt-12">
      <h2 className="font-heading text-base text-foreground">{t("source.title")}</h2>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">{t("source.body")}</p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <a
          href={ARCHIVE_URL}
          download
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
        >
          <Download className="h-4 w-4" />
          {t("source.download")}
        </a>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-foreground/30"
        >
          <Code2 className="h-4 w-4" />
          {t("source.repo")}
        </a>
      </div>
    </section>
  );
}