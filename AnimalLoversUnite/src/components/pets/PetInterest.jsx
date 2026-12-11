import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n";
import { expressInterest } from "@/lib/server-fns";

// "I'm interested": the rescue gets an email with the visitor's details so they
// can follow up and arrange a meeting. Only shown when the listing has an inbox
// and the animal is still looking for a home.
export default function PetInterest({ pet }) {
  const { t, tr } = useLanguage();
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const send = useServerFn(expressInterest);

  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("idle");
  const [emailed, setEmailed] = useState(false);

  // Every listing that is still looking for a home offers the CTA, so a visitor
  // is always sent to sign in first. Only an adopted animal hides it.
  if (pet.status === "adopted") return null;
  const hasInbox = Boolean(pet.rescue_email);

  // Signed-out visitors get a sign-in step in the dialog itself, so the
  // requirement is visible instead of a silent redirect.
  const start = () => {
    if (isLoadingAuth) return;
    setStatus("idle");
    setOpen(true);
  };

  const submit = async () => {
    if (status === "sending") return;
    setStatus("sending");
    try {
      const result = await send({
        data: { pet_id: pet.id, phone: phone.trim() || undefined, message: message.trim() || undefined },
      });
      setEmailed(Boolean(result.emailed));
      setStatus(result.sent ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <>
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-3">
        <Button type="button" onClick={start} disabled={isLoadingAuth} className="w-full rounded-full">
          <Mail className="h-4 w-4" /> {t("interest.cta")}
        </Button>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          {hasInbox
            ? t("interest.hint", { rescue: tr(pet, "rescue_name") || t("contact.rescue") })
            : t("interest.noInbox")}
        </p>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm gap-3 rounded-3xl border-border p-5">
          <DialogHeader className="text-start">
            <DialogTitle className="font-heading text-xl">
              {t(user ? "interest.dialog.title" : "interest.signin.title")}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t(user ? "interest.dialog.subtitle" : "interest.signin.body")}
            </DialogDescription>
          </DialogHeader>

          {!user ? (
            <Button type="button" onClick={() => navigateToLogin()} className="w-full rounded-full">
              {t("interest.signin.cta")}
            </Button>
          ) : status === "sent" ? (
            <div className="rounded-2xl bg-accent/10 p-3">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-accent">
                <CheckCircle2 className="h-4 w-4" />
                {t(emailed ? "interest.sent.title" : "interest.recorded.title")}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {t(emailed ? "interest.sent.body" : "interest.recorded.body")}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {!hasInbox ? (
                <p className="rounded-2xl bg-secondary/60 p-3 text-xs leading-relaxed text-muted-foreground">
                  {t("interest.noInbox")}
                </p>
              ) : null}
              <p className="text-[11px] text-muted-foreground">{t("interest.asAccount", { email: user.email })}</p>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("interest.phone")}
                </span>
                <Input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="mt-1.5"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {t("interest.message")}
                </span>
                <Textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder={t("interest.message.placeholder")}
                  maxLength={600}
                  rows={3}
                  className="mt-1.5"
                />
              </label>

              {status === "failed" ? (
                <p className="text-xs font-semibold text-destructive">{t("interest.failed")}</p>
              ) : null}

              <Button
                type="button"
                onClick={submit}
                disabled={status === "sending"}
                className="w-full rounded-full"
              >
                {t(status === "sending" ? "interest.sending" : "interest.send")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}