import { useLanguage } from "@/lib/i18n";

const steps = ["1", "2", "3", "4"];

export default function FosterSteps() {
  const { t } = useLanguage();

  return (
    <section>
      <h2 className="font-heading text-lg leading-tight text-foreground sm:text-xl">
        {t("students.steps.title")}
      </h2>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
        {t("students.steps.subtitle")}
      </p>

      <ol className="mt-3 space-y-2.5">
        {steps.map((key) => (
          <li key={key} className="flex gap-3 rounded-2xl border border-border/70 bg-card p-4">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {key}
            </span>
            <div className="min-w-0">
              <h3 className="font-heading text-[15px] leading-snug text-foreground">
                {t(`students.step.${key}.title`)}
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {t(`students.step.${key}.body`)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}