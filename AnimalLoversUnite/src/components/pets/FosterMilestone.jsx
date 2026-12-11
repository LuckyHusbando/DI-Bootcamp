import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Milestone } from "lucide-react";
import { Button } from "@/components/ui/button";
import UpdateDialog from "@/components/pets/UpdateDialog";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n";
import { getMilestoneEligibility } from "@/lib/server-fns";

// A fosterer records a milestone on the pet's page; the rescue can be emailed
// the same note so it is not only visible to visitors. The server accepts a
// milestone only from a member attached to the animal, so the action is offered
// to those members alone.
export default function FosterMilestone({ pet }) {
  const { t } = useLanguage();
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const router = useRouter();
  const fetchEligibility = useServerFn(getMilestoneEligibility);
  const [open, setOpen] = useState(false);

  const { data: eligibility } = useQuery({
    queryKey: ["milestone-eligibility", pet.id],
    queryFn: () => fetchEligibility({ data: { pet_id: pet.id } }),
    enabled: Boolean(user) && pet.status !== "adopted",
    staleTime: 30_000,
    retry: false,
  });

  if (pet.status === "adopted") return null;

  // A signed-out visitor still sees the action, because tapping it explains why
  // an account is needed. A signed-in member sees it only when allowed.
  const allowed = !user || eligibility?.eligible !== false;

  const start = () => {
    if (isLoadingAuth) return;
    if (!user) {
      navigateToLogin();
      return;
    }
    setOpen(true);
  };

  return (
    <>
      {allowed ? (
        <>
          <Button type="button" variant="outline" onClick={start} className="w-full rounded-full">
            <Milestone className="h-4 w-4" /> {t("updates.milestone.cta")}
          </Button>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            {t("updates.milestone.hint")}
          </p>
        </>
      ) : (
        <p className="rounded-2xl border border-border/70 bg-card px-3 py-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
          {t("updates.milestone.locked")}
        </p>
      )}

      <UpdateDialog
        pet={pet}
        kind="milestone"
        open={open}
        onOpenChange={setOpen}
        onPosted={() => router.invalidate()}
      />
    </>
  );
}