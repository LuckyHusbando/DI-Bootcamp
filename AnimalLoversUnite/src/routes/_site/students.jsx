import { createFileRoute, Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import FosterBenefits from "@/components/students/FosterBenefits";
import FosterSteps from "@/components/students/FosterSteps";
import FosterNotes from "@/components/students/FosterNotes";

export const Route = createFileRoute("/_site/students")({
  head: () => ({
    meta: [
      { title: "Fostering while studying at BGU · Animal Lovers Unite" },
      {
        name: "description",
        content:
          "How Ben-Gurion University students can foster a pet in Be'er Sheva for a few weeks: the benefits, the four-step process and what to sort out first.",
      },
    ],
  }),
  component: StudentsPage,
});

function StudentsPage() {
  const { t } = useLanguage();

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <header>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold text-secondary-foreground">
          <GraduationCap className="h-3.5 w-3.5" />
          {t("city")} · BGU
        </span>
        <h1 className="mt-2 font-heading text-2xl leading-tight text-foreground sm:text-3xl">
          {t("students.title")}
        </h1>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{t("students.subtitle")}</p>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Button asChild className="w-full rounded-full sm:w-auto">
            <Link to="/">{t("students.cta.pets")}</Link>
          </Button>
          <Button asChild variant="outline" className="w-full rounded-full sm:w-auto">
            <Link to="/chat">{t("students.cta.shadow")}</Link>
          </Button>
        </div>
      </header>

      <FosterBenefits />
      <FosterSteps />
      <FosterNotes />
    </div>
  );
}