import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Baby, Check, Heart, MapPin, ShieldCheck, Sun } from "lucide-react";
import { Image } from "@/components/ui/image";
import CareResources from "@/components/CareResources";
import CommitmentCard from "@/components/CommitmentCard";
import PetContactActions from "@/components/pets/PetContactActions";
import PetInterest from "@/components/pets/PetInterest";
import MarkAdoption from "@/components/pets/MarkAdoption";
import FosterMilestone from "@/components/pets/FosterMilestone";
import PetUpdates from "@/components/pets/PetUpdates";
import PetStatusBadge from "@/components/pets/PetStatusBadge";
import { useLanguage } from "@/lib/i18n";
import { useLikes } from "@/hooks/useLikes";
import { getPet, listPetUpdates } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/pets/$petId")({
  loader: async ({ params }) => {
    const pet = await getPet({ data: { id: params.petId } });
    const updates = pet ? await listPetUpdates({ data: { pet_id: params.petId } }) : [];
    return { pet, updates };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.pet?.name_en ?? "Pet profile"} · Animal Lovers Unite` },
      {
        name: "description",
        content:
          loaderData?.pet?.description_en?.slice(0, 155) ??
          "Meet a pet from a Be'er Sheva rescue and contact the shelter directly.",
      },
    ],
  }),
  component: PetProfilePage,
});

function PetProfilePage() {
  const { t, tr } = useLanguage();
  const { pet, updates } = Route.useLoaderData();
  const { isLiked, like, remove } = useLikes();

  if (!pet) {
    return (
      <div className="py-20 text-center">
        <p className="font-heading text-xl text-foreground">{t("pet.missing.title")}</p>
        <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">{t("pet.missing.body")}</p>
        <Link to="/" className="mt-4 inline-block rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
          {t("common.back")}
        </Link>
      </div>
    );
  }

  const saved = isLiked(pet.id);
  const age = [
    pet.age_years ? `${pet.age_years} ${t("pet.years")}` : null,
    pet.age_months ? `${pet.age_months} ${t("pet.months")}` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="mx-auto max-w-xl pb-28 sm:pb-2">
      <div className="relative overflow-hidden rounded-[28px] border border-border/70">
        <Image
          src={pet.photo_url}
          alt={tr(pet, "name")}
          fittingType="fill"
          className="h-[34svh] min-h-[210px] w-full object-cover sm:h-[42svh] sm:min-h-[280px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25" />
        <Link
          to="/"
          className="absolute start-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-card/90 text-foreground backdrop-blur transition hover:bg-card"
          aria-label={t("common.back")}
        >
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
        </Link>
        <button
          type="button"
          onClick={() => (saved ? remove(pet.id) : like(pet.id, pet.status))}
          aria-label={t("commit.save")}
          className={`absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur transition ${
            saved ? "bg-primary text-primary-foreground" : "bg-card/90 text-foreground hover:bg-card"
          }`}
        >
          <Heart className="h-5 w-5" fill={saved ? "currentColor" : "none"} strokeWidth={2} />
        </button>
        <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
          <div className="mb-2 flex flex-wrap gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
            <span className="rounded-full bg-primary px-2.5 py-1">{t(`badge.${pet.availability}`)}</span>
            <PetStatusBadge status={pet.status} className="px-2.5 py-1 shadow-none" />
            <span className="flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 backdrop-blur">
              <MapPin className="h-3 w-3" /> {tr(pet, "neighborhood")}
            </span>
          </div>
          <h1 className="font-heading text-3xl leading-none sm:text-4xl">{tr(pet, "name")}</h1>
          <p className="mt-1.5 text-[13px] text-white/85 sm:mt-2 sm:text-sm">
            {tr(pet, "breed")} · {age} · {t(`pet.${pet.size}`)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:grid-cols-4">
        <Fact label={t("pet.gender")} value={t(`pet.${pet.gender}`)} />
        <Fact label={t("pet.age")} value={age} />
        <Fact label={t("pet.size")} value={t(`pet.${pet.size}`)} />
        <Fact label={t("pet.neighborhood")} value={tr(pet, "neighborhood")} />
      </div>

      <div className="mt-4">
        <PetContactActions pet={pet} sticky />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {pet.vaccinated ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent">
            <ShieldCheck className="h-3.5 w-3.5" /> {t("pet.vaccinated")}
          </span>
        ) : null}
        {pet.neutered ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
            <Check className="h-3.5 w-3.5" /> {t("pet.neutered")}
          </span>
        ) : null}
        {pet.good_with_kids ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
            <Baby className="h-3.5 w-3.5" /> {t("pet.goodWithKids")}
          </span>
        ) : null}
      </div>

      <Section title={t("pet.about")}>{tr(pet, "description")}</Section>
      <PetUpdates pet={pet} updates={updates} />
      <CommitmentCard />
      <Section title={t("pet.care")}>{tr(pet, "care_needs")}</Section>

      <div className="mt-5 rounded-3xl border border-amber-200/70 bg-amber-50 p-4 sm:p-5 dark:border-amber-900/50 dark:bg-amber-950/30">
        <h2 className="flex items-center gap-2 font-heading text-lg text-amber-900 dark:text-amber-100">
          <Sun className="h-4 w-4" /> {t("pet.desert")}
        </h2>
        <p className="mt-2 text-[13.5px] leading-relaxed text-amber-900/80 dark:text-amber-100/80">{tr(pet, "desert_notes")}</p>
      </div>

      <CareResources />

      <div className="mt-5 rounded-3xl border border-border bg-card p-4 sm:p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          {t(pet.rescue_type === "municipal" ? "contact.municipal" : "contact.rescue")}
        </p>
        <h2 className="mt-1 font-heading text-lg text-foreground">{tr(pet, "rescue_name")}</h2>
        <div className="mt-4 space-y-2">
          <PetInterest pet={pet} />
          <PetContactActions pet={pet} />
          <MarkAdoption pet={pet} />
          <FosterMilestone pet={pet} />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t("contact.note")}</p>
      </div>
    </div>
  );
}

function Fact({ label, value }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card px-3 py-2 sm:py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-[13px] font-semibold text-foreground">{value}</p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mt-5 rounded-3xl border border-border/70 bg-card p-4 sm:p-5">
      <h2 className="font-heading text-lg text-foreground">{title}</h2>
      <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}