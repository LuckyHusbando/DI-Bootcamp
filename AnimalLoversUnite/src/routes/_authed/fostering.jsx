import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Milestone } from "lucide-react";
import MilestoneTimeline from "@/components/fostering/MilestoneTimeline";
import { useLanguage } from "@/lib/i18n";
import { listMyMilestones } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/fostering")({
  loader: () => listMyMilestones(),
  head: () => ({
    meta: [
      { title: "My fostering · Animal Lovers Unite" },
      {
        name: "description",
        content: "The pets you are fostering and the milestones you recorded along the way.",
      },
    ],
  }),
  component: FosteringPage,
});

function FosteringPage() {
  const { t } = useLanguage();
  const milestones = Route.useLoaderData();

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="font-heading text-xl leading-tight text-foreground sm:text-2xl">{t("fostering.title")}</h1>
        <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground sm:text-[13px]">
          {t("fostering.subtitle")}
        </p>
      </div>

      {milestones.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-border bg-card/70 px-6 py-10 text-center sm:px-8 sm:py-14">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
            <Milestone className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-heading text-xl text-foreground">{t("fostering.empty.title")}</h2>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            {t("fostering.empty.body")}
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            {t("fostering.empty.cta")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      ) : (
        <MilestoneTimeline milestones={milestones} />
      )}
    </div>
  );
}