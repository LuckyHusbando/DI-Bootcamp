import { Baby, Cat, Dog, MapPin, Ruler } from "lucide-react";
import { Image } from "@/components/ui/image";
import PetStatusBadge from "@/components/pets/PetStatusBadge";
import { useLanguage } from "@/lib/i18n";

const badgeStyles = {
  adoption: "bg-primary text-primary-foreground",
  fostering: "bg-accent text-accent-foreground",
  both: "bg-foreground/90 text-background",
};

const badgeKeys = {
  adoption: "badge.adoption",
  fostering: "badge.fostering",
  both: "badge.both",
};

export default function PetCard({ pet }) {
  const { t, tr } = useLanguage();
  const name = tr(pet, "name");
  const age = [
    pet.age_years ? `${pet.age_years} ${t("pet.years")}` : null,
    pet.age_months ? `${pet.age_months} ${t("pet.months")}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[28px] border border-border/70 bg-card shadow-[0_28px_70px_-38px_rgba(74,48,30,0.55)]">
      <div className="relative min-h-0 flex-1">
        <Image
          src={pet.photo_url}
          alt={name}
          fittingType="fill"
          className="h-full w-full object-cover"
          draggable={false}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/5" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
          <div className="flex flex-wrap gap-1.5">
            <span
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] shadow-sm ${
                badgeStyles[pet.availability] || badgeStyles.adoption
              }`}
            >
              {t(badgeKeys[pet.availability] || "badge.adoption")}
            </span>
            <PetStatusBadge status={pet.status} />
          </div>
          <span className="flex items-center gap-1 rounded-full bg-card/90 px-2.5 py-1.5 text-[11px] font-semibold text-foreground backdrop-blur">
            <MapPin className="h-3 w-3" strokeWidth={2.4} />
            {tr(pet, "neighborhood")}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
          <h2 className="font-heading text-[26px] leading-none drop-shadow-sm sm:text-[32px]">{name}</h2>
          <p className="mt-1.5 text-[12px] text-white/85 sm:mt-2 sm:text-[13px]">
            {tr(pet, "breed")} · {age}
          </p>
        </div>
      </div>

      <div className="space-y-2 bg-card p-3 sm:space-y-3 sm:p-4">
        <p className="line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground sm:text-[13px]">{tr(pet, "description")}</p>
        <div className="flex flex-wrap gap-1.5">
          <Chip Icon={pet.species === "cat" ? Cat : Dog}>{tr(pet, "breed")}</Chip>
          <Chip>{t(`pet.${pet.gender}`)}</Chip>
          <Chip Icon={Ruler}>{t(`pet.${pet.size}`)}</Chip>
          {pet.good_with_kids ? <Chip Icon={Baby}>{t("pet.goodWithKids")}</Chip> : null}
        </div>
      </div>
    </article>
  );
}

function Chip({ Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-secondary/70 px-2.5 py-1 text-[11px] font-medium text-secondary-foreground">
      {Icon ? <Icon className="h-3 w-3" strokeWidth={2} /> : null}
      {children}
    </span>
  );
}