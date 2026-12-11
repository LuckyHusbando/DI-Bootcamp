import { createFileRoute } from "@tanstack/react-router";
import DiscoverDeck from "@/components/DiscoverDeck";
import SourceDownload from "@/components/SourceDownload";
import { listPets } from "@/lib/server-fns";

export const Route = createFileRoute("/_site/")({
  loader: () => listPets(),
  head: () => ({
    meta: [
      { title: "Animal Lovers Unite · Be'er Sheva" },
      {
        name: "description",
        content: "Meet pets from Be'er Sheva rescues and the municipal shelter, and find the one for you.",
      },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  const pets = Route.useLoaderData();
  return (
    <>
      <DiscoverDeck pets={pets} />
      <SourceDownload />
    </>
  );
}