import { useLanguage } from "@/lib/i18n";

const notes = ["1", "2", "3", "4"];

export default function FosterNotes() {
  const { t } = useLanguage();

  return (
    <section>
      <h2 className="font-heading text-lg leading-tight text-foreground sm:text-xl">
        {t("students.notes.title")}
      </h2>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {notes.map((key) => (
          <div key={key} className="rounded-2xl bg-muted/60 p-4">
            <h3 className="text-[13px] font-semibold text-foreground">{t(`students.note.${key}.title`)}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
              {t(`students.note.${key}.body`)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}