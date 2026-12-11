import { createFileRoute } from "@tanstack/react-router";
import { useLanguage } from "@/lib/i18n";
import ShelterCard from "@/components/shelters/ShelterCard";
import { listShelters } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/shelters")({
  loader: () => listShelters(),
  head: () => ({
    meta: [
      { title: "Rescues & shelters in Be'er Sheva · Animal Lovers Unite" },
      {
        name: "description",
        content:
          "Phone, WhatsApp, email and address for every animal rescue, volunteer group and the municipal pound in Be'er Sheva.",
      },
    ],
  }),
  component: SheltersPage,
});

function SheltersPage() {
  const shelters = Route.useLoaderData();
  const { t } = useLanguage();

  return (
    <div>
      <header className="px-1">
        <h1 className="font-heading text-2xl leading-tight text-foreground sm:text-3xl">{t("shelters.title")}</h1>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t("shelters.subtitle")}</p>
      </header>

      <div className="mt-5 space-y-4">
        {shelters.length ? (
          shelters.map((shelter) => <ShelterCard key={shelter.id} shelter={shelter} />)
        ) : (
          <p className="rounded-3xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            {t("shelters.empty")}
          </p>
        )}
      </div>

      <p className="mt-6 px-1 text-[11.5px] leading-relaxed text-muted-foreground">{t("shelters.note")}</p>
    </div>
  );
}