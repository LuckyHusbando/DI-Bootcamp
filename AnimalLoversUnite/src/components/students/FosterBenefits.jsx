import { GraduationCap, HandCoins, HeartHandshake, PawPrint } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

const benefits = [
  { key: "1", Icon: HeartHandshake },
  { key: "2", Icon: HandCoins },
  { key: "3", Icon: GraduationCap },
  { key: "4", Icon: PawPrint },
];

export default function FosterBenefits() {
  const { t } = useLanguage();

  return (
    <section>
      <h2 className="font-heading text-lg leading-tight text-foreground sm:text-xl">
        {t("students.benefits.title")}
      </h2>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
        {t("students.benefits.subtitle")}
      </p>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {benefits.map(({ key, Icon }) => (
          <div key={key} className="rounded-2xl border border-border/70 bg-card p-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Icon className="h-4 w-4" />
            </span>
            <h3 className="mt-2.5 font-heading text-[15px] leading-snug text-foreground">
              {t(`students.benefit.${key}.title`)}
            </h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
              {t(`students.benefit.${key}.body`)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}