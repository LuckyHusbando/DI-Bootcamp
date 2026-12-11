import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, Heart, MapPin, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import StatusChanges from "@/components/saved/StatusChanges";
import MarkAdoption from "@/components/pets/MarkAdoption";
import { useLanguage } from "@/lib/i18n";
import { useLikes } from "@/hooks/useLikes";
import { listPets } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/saved")({
  loader: () => listPets(),
  head: () => ({
    meta: [
      { title: "Saved pets · Animal Lovers Unite" },
      { name: "description", content: "The pets you saved while meeting Be'er Sheva rescues and the municipal shelter." },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const { t, tr } = useLanguage();
  const pets = Route.useLoaderData();
  const { likedIds, remove, savedStatus } = useLikes();
  const saved = likedIds.map((id) => pets.find((p) => p.id === id)).filter(Boolean);

  // Pets whose journey moved on since the moment they were saved.
  const changes = saved
    .filter((pet) => savedStatus[pet.id] && savedStatus[pet.id] !== pet.status)
    .map((pet) => ({ pet, status: pet.status }));

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-5">
        <h1 className="font-heading text-xl leading-tight text-foreground sm:text-2xl">{t("saved.title")}</h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground sm:text-[13px]">{t("saved.subtitle")}</p>
      </div>

      <StatusChanges changes={changes} />

      {saved.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-border bg-card/70 px-6 py-10 text-center sm:px-8 sm:py-14">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Heart className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl text-foreground">{t("saved.empty.title")}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("saved.empty.body")}</p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            {t("saved.browse")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {saved.map((pet) => (
            <li key={pet.id}>
              <div className="flex items-stretch gap-2.5 rounded-3xl border border-border/70 bg-card p-2">
                <Link to="/pets/$petId" params={{ petId: pet.id }} className="shrink-0">
                  <Image
                    src={pet.photo_url}
                    alt={tr(pet, "name")}
                    fittingType="fill"
                    className="h-[72px] w-[64px] rounded-2xl object-cover sm:h-[86px] sm:w-[76px]"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <Link to="/pets/$petId" params={{ petId: pet.id }} className="min-w-0">
                    <p className="truncate font-heading text-base leading-tight text-foreground sm:text-lg">{tr(pet, "name")}</p>
                    <p className="truncate text-[12px] text-muted-foreground">{tr(pet, "breed")}</p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {tr(pet, "neighborhood")} · {t(`badge.${pet.availability}`)}
                    </p>
                  </Link>
                  <MarkAdoption pet={pet} compact />
                </div>
                <div className="flex flex-col items-center justify-center gap-1 pe-1">
                  <Link
                    to="/pets/$petId"
                    params={{ petId: pet.id }}
                    aria-label={t("saved.view")}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground transition hover:bg-primary hover:text-primary-foreground"
                  >
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(pet.id)}
                    aria-label={t("saved.remove")}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/alerts"
        className="mt-5 flex items-center justify-between gap-2 rounded-3xl border border-border/70 bg-card p-3.5 transition hover:border-primary/40"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Bell className="h-4 w-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-foreground">{t("saved.alerts")}</span>
            <span className="mt-0.5 block text-[11.5px] leading-relaxed text-muted-foreground">
              {t("saved.alerts.hint")}
            </span>
          </span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" />
      </Link>
    </div>
  );
}