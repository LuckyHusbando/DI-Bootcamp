import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import AlertPreferences from "@/components/alerts/AlertPreferences";
import AlertMatches from "@/components/alerts/AlertMatches";
import { useLanguage } from "@/lib/i18n";
import { getAlerts, markAlertsSeen } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/alerts")({
  loader: () => getAlerts(),
  head: () => ({
    meta: [
      { title: "New-pet alerts · Animal Lovers Unite" },
      {
        name: "description",
        content: "Save what you are looking for and see every new pet that matches it in Be'er Sheva.",
      },
    ],
  }),
  component: AlertsPage,
});

function AlertsPage() {
  const { t } = useLanguage();
  const { preference, matches, newCount } = Route.useLoaderData();
  const markSeen = useServerFn(markAlertsSeen);

  // Looking at the list is seeing it: the next visit only flags newer listings.
  useEffect(() => {
    if (!preference) return;
    markSeen().catch(() => {});
  }, [preference, markSeen]);

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="font-heading text-xl leading-tight text-foreground sm:text-2xl">{t("alerts.title")}</h1>
        <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground sm:text-[13px]">
          {t("alerts.subtitle")}
        </p>
      </div>

      <AlertPreferences preference={preference} />
      <AlertMatches matches={matches} newCount={newCount} />
    </div>
  );
}