import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PhotoField from "@/components/pets/PhotoField";
import { useLanguage } from "@/lib/i18n";
import { postPetUpdate } from "@/lib/server-fns";

// One dialog for both kinds: a rescue's update, or a fosterer's milestone.
export default function UpdateDialog({ pet, kind, open, onOpenChange, onPosted }) {
  const { t } = useLanguage();
  const post = useServerFn(postPetUpdate);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photo, setPhoto] = useState(null);
  const [notify, setNotify] = useState(true);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    if (open) setStatus("idle");
  }, [open]);

  const submit = async () => {
    if (status === "saving" || !body.trim()) return;
    setStatus("saving");
    try {
      const result = await post({
        data: {
          pet_id: pet.id,
          kind,
          title: title.trim() || undefined,
          body: body.trim(),
          photo_url: photo || undefined,
          notify_rescue: pet.rescue_email ? notify : false,
        },
      });
      toast.success(t(result.emailed ? "updates.postedEmailed" : "updates.posted"));
      setTitle("");
      setBody("");
      setPhoto(null);
      setStatus("idle");
      onOpenChange(false);
      onPosted?.();
    } catch (error) {
      const code = error?.status ?? error?.response?.status;
      setStatus(code === 403 ? "locked" : "error");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm gap-3 rounded-3xl border-border p-5">
        <DialogHeader className="text-start">
          <DialogTitle className="font-heading text-xl">
            {t(kind === "milestone" ? "updates.dialog.milestone.title" : "updates.dialog.update.title")}
          </DialogTitle>
          <DialogDescription className="text-xs">{t("updates.dialog.subtitle")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("updates.titleField")}
            </span>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t("updates.titlePlaceholder")}
              maxLength={80}
              className="mt-1.5"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("updates.body")}
            </span>
            <Textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder={t("updates.body.placeholder")}
              maxLength={600}
              rows={4}
              className="mt-1.5"
            />
          </label>

          <PhotoField value={photo} onChange={setPhoto} />
          <p className="text-[11px] leading-relaxed text-muted-foreground">{t("updates.photo.hint")}</p>

          {pet.rescue_email ? (
            <label className="flex items-center gap-2 rounded-2xl border border-border/70 px-3 py-2">
              <input
                type="checkbox"
                checked={notify}
                onChange={(event) => setNotify(event.target.checked)}
                className="h-4 w-4 accent-[hsl(var(--primary))]"
              />
              <span className="text-[12.5px] text-foreground">{t("updates.notify")}</span>
            </label>
          ) : null}

          {status === "error" ? (
            <p className="text-xs font-semibold text-destructive">{t("updates.error")}</p>
          ) : null}
          {status === "locked" ? (
            <p className="text-xs font-semibold text-destructive">
              {t(kind === "milestone" ? "updates.milestone.locked" : "updates.locked")}
            </p>
          ) : null}

          <Button
            type="button"
            onClick={submit}
            disabled={status === "saving" || !body.trim()}
            className="w-full rounded-full"
          >
            {t(status === "saving" ? "updates.saving" : "updates.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}