import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n";
import { recordAdoption } from "@/lib/server-fns";

// Records the pet in the member's own adoption history. `compact` renders the
// same action as a small inline link for a list row.
export default function MarkAdoption({ pet, compact = false }) {
  const { t } = useLanguage();
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const save = useServerFn(recordAdoption);
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("idle");

  const start = () => {
    if (isLoadingAuth) return;
    if (!user) {
      navigateToLogin();
      return;
    }
    setDate(new Date().toLocaleDateString("en-CA"));
    setNotes("");
    setStatus("idle");
    setOpen(true);
  };

  const submit = async () => {
    if (status === "saving" || !date) return;
    setStatus("saving");
    try {
      await save({
        data: { pet_id: pet.id, adopted_date: date, notes: notes.trim() || undefined },
      });
      setStatus("saved");
      toast.success(t("adopt.saved.title"), { description: t("adopt.saved.body") });
      await router.invalidate();
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={start}
          disabled={isLoadingAuth}
          className="mt-1 inline-flex items-center gap-1 self-start text-[11px] font-semibold text-primary transition hover:underline disabled:opacity-50"
        >
          <HeartHandshake className="h-3 w-3" /> {t("adopt.cta")}
        </button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={start}
          disabled={isLoadingAuth}
          className="w-full rounded-full"
        >
          <HeartHandshake className="h-4 w-4" /> {t("adopt.cta")}
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm gap-3 rounded-3xl border-border p-5">
          <DialogHeader className="text-start">
            <DialogTitle className="font-heading text-xl">{t("adopt.dialog.title")}</DialogTitle>
            <DialogDescription className="text-xs">{t("adopt.dialog.subtitle")}</DialogDescription>
          </DialogHeader>

          {status === "saved" ? (
            <div className="rounded-2xl bg-accent/10 p-3">
              <p className="text-sm font-semibold text-accent">{t("adopt.saved.title")}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t("adopt.saved.body")}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("adopt.date")}
                </span>
                <Input
                  type="date"
                  dir="ltr"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="mt-1.5"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("adopt.notes")}
                </span>
                <Textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder={t("adopt.notes.placeholder")}
                  maxLength={400}
                  rows={3}
                  className="mt-1.5"
                />
              </label>

              {status === "error" ? (
                <p className="text-xs font-semibold text-destructive">{t("adopt.error")}</p>
              ) : null}

              <Button
                type="button"
                onClick={submit}
                disabled={status === "saving" || !date}
                className="w-full rounded-full"
              >
                {t(status === "saving" ? "adopt.saving" : "adopt.save")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}