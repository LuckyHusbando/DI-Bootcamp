import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { MessageSquarePlus, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import UpdateDialog from "@/components/pets/UpdateDialog";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n";
import { formatDay } from "@/lib/format";
import { deletePetUpdate, getMyProfile } from "@/lib/server-fns";

// The pet's timeline: rescue updates and fostering milestones together.
export default function PetUpdates({ pet, updates }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const removeUpdate = useServerFn(deletePetUpdate);
  const fetchProfile = useServerFn(getMyProfile);
  const [open, setOpen] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ["my-profile"],
    queryFn: () => fetchProfile(),
    enabled: Boolean(user),
    staleTime: 60_000,
    retry: false,
  });

  const canPost = ["rescue_worker", "veterinarian"].includes(profile?.user_type);

  const remove = async (id) => {
    await removeUpdate({ data: { id } });
    await router.invalidate();
  };

  return (
    <div className="mt-5 rounded-3xl border border-border/70 bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg text-foreground">{t("updates.title")}</h2>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{t("updates.subtitle")}</p>
        </div>
        {canPost ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setOpen(true)}
            className="shrink-0 rounded-full"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" /> {t("updates.post")}
          </Button>
        ) : null}
      </div>

      {updates.length === 0 ? (
        <p className="mt-3 text-[13px] text-muted-foreground">{t("updates.empty")}</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {updates.map((update) => (
            <li key={update.id} className="rounded-2xl border border-border/70 bg-background/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                    update.kind === "milestone"
                      ? "bg-accent/10 text-accent"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {t(update.kind === "milestone" ? "updates.kind.foster" : "updates.kind.rescue")}
                </span>
                <span className="text-[11px] text-muted-foreground">{formatDay(update.created_date)}</span>
              </div>

              {update.title ? (
                <p className="mt-1.5 font-heading text-base leading-tight text-foreground">{update.title}</p>
              ) : null}
              <p className="mt-1 whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">
                {update.body}
              </p>

              {update.photo_url ? (
                <Image
                  src={update.photo_url}
                  alt=""
                  fittingType="fill"
                  className="mt-2 h-40 w-full rounded-xl object-cover"
                />
              ) : null}

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="truncate text-[11px] text-muted-foreground">
                  {t("updates.by")} {update.author_name}
                </p>
                {user && update.created_by_id === user.id ? (
                  <button
                    type="button"
                    onClick={() => remove(update.id)}
                    className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-muted-foreground transition hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" /> {t("updates.delete")}
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      <UpdateDialog
        pet={pet}
        kind="update"
        open={open}
        onOpenChange={setOpen}
        onPosted={() => router.invalidate()}
      />
    </div>
  );
}