import { useState } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n";

// Direct contact with whoever listed the animal: one tap to message on
// WhatsApp (after previewing the message with the pet), one to call.
// `sticky` also pins the buttons to the bottom of a phone screen.
// Renders nothing when the rescue left no contact details.
export default function PetContactActions({ pet, sticky = false }) {
  const { t, tr } = useLanguage();
  const [open, setOpen] = useState(false);
  const phone = (pet.rescue_phone ?? "").trim();
  const whatsapp = (pet.rescue_whatsapp ?? "").trim();
  if (!phone && !whatsapp) return null;

  const name = tr(pet, "name");
  const message = t("contact.message", { name });
  const waLink = whatsapp
    ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`
    : null;

  const whatsappButton = (compact) => (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 font-semibold text-white transition hover:brightness-95 ${
        compact ? "py-2.5 text-[13px]" : "py-3 text-sm"
      }`}
    >
      <MessageCircle className="h-4 w-4" /> {t("contact.whatsapp")}
    </button>
  );

  const callButton = (compact) => (
    <a
      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 font-semibold text-foreground transition hover:border-foreground/30 ${
        compact ? "py-2.5 text-[13px]" : "py-3 text-sm"
      }`}
    >
      <Phone className="h-4 w-4" /> {phone}
    </a>
  );

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row">
        {waLink ? whatsappButton(false) : null}
        {phone ? callButton(false) : null}
      </div>

      {sticky ? (
        <div className="fixed inset-x-0 bottom-[calc(54px_+_env(safe-area-inset-bottom))] z-30 border-t border-border/70 bg-background/95 px-3 py-2 backdrop-blur-lg sm:hidden">
          <div className="mx-auto flex max-w-md gap-2">
            {waLink ? whatsappButton(true) : null}
            {phone ? callButton(true) : null}
          </div>
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm gap-3 rounded-3xl border-border p-5">
          <DialogHeader className="text-start">
            <DialogTitle className="font-heading text-xl">{t("contact.dialog.title")}</DialogTitle>
            <DialogDescription className="text-xs">{t("contact.dialog.subtitle")}</DialogDescription>
          </DialogHeader>

          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-secondary/40 p-3">
            <Image
              src={pet.photo_url}
              alt={name}
              fittingType="fill"
              className="h-16 w-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="truncate font-heading text-base text-foreground">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{tr(pet, "rescue_name")}</p>
            </div>
          </div>

          <p className="rounded-2xl bg-[#25D366]/10 p-3 text-[13.5px] leading-relaxed text-foreground">
            {message}
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white transition hover:brightness-95"
            >
              <MessageCircle className="h-4 w-4" /> {t("contact.dialog.send")}
            </a>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center justify-center rounded-full border border-border px-4 py-3 text-sm font-semibold text-foreground transition hover:border-foreground/30"
            >
              {t("common.close")}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}