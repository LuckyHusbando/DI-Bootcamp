import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence } from "framer-motion";
import { ArrowRight, Eye, EyeOff, GraduationCap, Heart, RotateCcw, X } from "lucide-react";
import SwipeCard from "@/components/SwipeCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/lib/i18n";
import { useLikes } from "@/hooks/useLikes";

const filters = [
  { value: "all", key: "filter.all" },
  { value: "adoption", key: "filter.adoption" },
  { value: "fostering", key: "filter.fostering" },
];

const speciesFilters = [
  { value: "all", key: "filter.species.all" },
  { value: "dog", key: "filter.species.dog" },
  { value: "cat", key: "filter.species.cat" },
];

export default function DiscoverDeck({ pets }) {
  const { t, tr } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [species, setSpecies] = useState("all");
  const [breed, setBreed] = useState("all");
  // Adopted pets have found their home, so they stay out of the deck by default.
  const [hideAdopted, setHideAdopted] = useState(true);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState("like");
  const { like } = useLikes();

  useEffect(() => {
    setIndex(0);
  }, [filter, species, breed, hideAdopted]);

  useEffect(() => {
    setBreed("all");
  }, [species]);

  const ofSpecies = useMemo(
    () => (species === "all" ? pets : pets.filter((p) => p.species === species)),
    [pets, species],
  );

  // Breed choices come from the listings of the selected pet type.
  const breedOptions = useMemo(() => {
    const seen = new Map();
    ofSpecies.forEach((pet) => {
      const key = pet.breed_en?.trim();
      if (key && !seen.has(key)) seen.set(key, tr(pet, "breed"));
    });
    return Array.from(seen, ([value, label]) => ({ value, label }));
  }, [ofSpecies, tr]);

  const list = useMemo(
    () =>
      ofSpecies.filter(
        (p) =>
          (filter === "all" || p.availability === filter || p.availability === "both") &&
          (breed === "all" || p.breed_en?.trim() === breed) &&
          (!hideAdopted || p.status !== "adopted"),
      ),
    [ofSpecies, filter, breed, hideAdopted],
  );

  const current = list[index];
  const next = list[index + 1];

  const decide = (dir) => {
    if (!current) return;
    if (dir === "like") like(current.id, current.status);
    setDirection(dir);
    setIndex((i) => i + 1);
  };

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-6">
        <div>
          <h1 className="font-heading text-xl leading-tight text-foreground sm:text-2xl">{t("deck.title")}</h1>
          <p className="mt-0.5 text-[12px] text-muted-foreground sm:mt-1 sm:text-[13px]">{t("deck.subtitle")}</p>
        </div>
        {current ? (
          <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
            {t("deck.progress", { n: index + 1, total: list.length })}
          </span>
        ) : null}
      </div>

      <div className="mb-4 flex flex-wrap gap-2 sm:mb-5">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition sm:px-3.5 sm:py-1.5 ${
              filter === f.value
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-muted-foreground hover:border-foreground/30"
            }`}
          >
            {t(f.key)}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setHideAdopted((value) => !value)}
          aria-pressed={hideAdopted}
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition sm:px-3.5 sm:py-1.5 ${
            hideAdopted
              ? "border-foreground bg-foreground text-background"
              : "border-border bg-card text-muted-foreground hover:border-foreground/30"
          }`}
        >
          {hideAdopted ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {t("filter.hideAdopted")}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 sm:mb-5">
        <div className="flex flex-1 flex-wrap gap-2">
          {speciesFilters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setSpecies(f.value)}
              className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold transition sm:px-3.5 sm:py-1.5 ${
                species === f.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40"
              }`}
            >
              {t(f.key)}
            </button>
          ))}
        </div>

        {breedOptions.length > 0 ? (
          <Select value={breed} onValueChange={setBreed}>
            <SelectTrigger className="h-8 w-auto min-w-0 shrink-0 gap-1 rounded-full border-border bg-card px-3 text-xs font-semibold text-muted-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filter.breed.all")}</SelectItem>
              {breedOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
      </div>

      <div className="relative mx-auto h-[min(56svh,500px)] min-h-[290px] w-full">
        {next ? (
          <div className="absolute inset-0 z-0 translate-y-3 scale-[0.955]">
            <SwipeCard pet={next} isTop={false} direction={direction} onDecide={() => {}} />
          </div>
        ) : null}

        <AnimatePresence initial={false}>
          {current ? (
            <SwipeCard key={current.id} pet={current} isTop direction={direction} onDecide={decide} />
          ) : null}
        </AnimatePresence>

        {!current ? (
          <div className="flex h-full flex-col items-center justify-center rounded-[28px] border border-dashed border-border bg-card/70 px-8 text-center">
            <span className="text-4xl" aria-hidden="true">
              🐾
            </span>
            <h2 className="mt-4 font-heading text-xl text-foreground">{t("deck.empty.title")}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("deck.empty.body")}</p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Link
                to="/saved"
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                <Heart className="h-4 w-4" /> {t("deck.empty.saved")}
              </Link>
              <button
                type="button"
                onClick={() => setIndex(0)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border px-4 py-2.5 text-sm font-semibold text-foreground"
              >
                <RotateCcw className="h-4 w-4" /> {t("deck.empty.reset")}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {current ? (
        <div className="mt-5 flex items-center justify-center gap-3 sm:mt-7">
          <button
            type="button"
            onClick={() => decide("pass")}
            aria-label={t("deck.pass")}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:border-foreground/30 active:scale-95 sm:h-14 sm:w-14"
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.2} />
          </button>

          <Link
            to="/pets/$petId"
            params={{ petId: current.id }}
            className="inline-flex h-12 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground shadow-sm transition hover:border-foreground/30 sm:h-14 sm:px-5"
          >
            {t("deck.details")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>

          <button
            type="button"
            onClick={() => decide("like")}
            aria-label={t("deck.like")}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_10px_24px_-10px_rgba(199,91,57,0.9)] transition hover:bg-primary/90 active:scale-95 sm:h-14 sm:w-14"
          >
            <Heart className="h-5 w-5 sm:h-6 sm:w-6" fill="currentColor" strokeWidth={0} />
          </button>
        </div>
      ) : null}

      <Link
        to="/students"
        className="mt-6 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-muted-foreground transition hover:text-foreground"
      >
        <GraduationCap className="h-3.5 w-3.5" />
        {t("students.teaser")}
      </Link>
    </div>
  );
}