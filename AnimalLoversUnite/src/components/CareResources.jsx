import { ArrowUpRight, BookOpen } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { useExperience } from "@/lib/experience";
import { careResources } from "@/data/careResources";

const levelLabels = {
  new: { en: "First pet", he: "חיה ראשונה" },
  some: { en: "Some experience", he: "ניסיון כלשהו" },
  pro: { en: "Experienced", he: "מנוסים" },
  all: { en: "All levels", he: "כל הרמות" },
};

export default function CareResources() {
  const { t, lang } = useLanguage();
  const { level, setLevel } = useExperience();
  const items = careResources[level] || careResources.all;

  return (
    <div className="mt-5 rounded-3xl border border-border/70 bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-lg text-foreground">
            <BookOpen className="h-4 w-4 text-primary" /> {t("resources.title")}
          </h2>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{t("resources.for")}</p>
        </div>
        <select
          aria-label={t("resources.change")}
          value={level || "all"}
          onChange={(e) => setLevel(e.target.value)}
          className="rounded-full border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground"
        >
          {Object.entries(levelLabels).map(([value, labels]) => (
            <option key={value} value={value}>
              {labels[lang]}
            </option>
          ))}
        </select>
      </div>

      <ul className="mt-3 space-y-1.5">
        {items.map((item) => (
          <li key={item.url}>
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl px-2.5 py-2 transition hover:bg-secondary/60 sm:px-3 sm:py-2.5"
            >
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold text-foreground">
                  {lang === "he" ? item.label_he : item.label_en}
                </span>
                <span className="block text-[11px] text-muted-foreground">{item.source}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}