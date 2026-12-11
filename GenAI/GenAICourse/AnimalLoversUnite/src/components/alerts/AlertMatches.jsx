import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n";

// The listings that match the member's preferences, with the newest flagged.
export default function AlertMatches({ matches, newCount }) {
  const { t, tr } = useLanguage();

  return (
    <div className="mt-3 rounded-3xl border border-border/70 bg-card p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-lg text-foreground">{t("alerts.matches")}</h2>
        {newCount > 0 ? (
          <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground">
            {t("alerts.newCount", { n: newCount })}
          </span>
        ) : null}
      </div>

      {matches.length === 0 ? (
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("alerts.matches.empty")}</p>
      ) : (
        <ul className="mt-2.5 space-y-2">
          {matches.map((pet) => (
            <li key={pet.id}>
              <Link
                to="/pets/$petId"
                params={{ petId: pet.id }}
                className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-background/60 p-2 transition hover:border-primary/40"
              >
                <Image
                  src={pet.photo_url}
                  alt={tr(pet, "name")}
                  fittingType="fill"
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-[15px] leading-tight text-foreground">{tr(pet, "name")}</p>
                  <p className="truncate text-[11.5px] text-muted-foreground">
                    {tr(pet, "breed")} · {t(`badge.${pet.availability}`)} · {t(`pet.${pet.size}`)}
                  </p>
                </div>
                {pet.is_new ? (
                  <span className="shrink-0 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-accent">
                    {t("alerts.newBadge")}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}