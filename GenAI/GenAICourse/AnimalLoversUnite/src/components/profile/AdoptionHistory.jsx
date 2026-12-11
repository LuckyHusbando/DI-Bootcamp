import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n";
import { deleteAdoption } from "@/lib/server-fns";

// The pets this member brought home, newest first.
export default function AdoptionHistory({ adoptions }) {
  const { t, tr, lang } = useLanguage();
  const router = useRouter();
  const remove = useServerFn(deleteAdoption);
  const [busyId, setBusyId] = useState(null);

  const formatDate = (value) => {
    if (!value) return t("history.unknownDate");
    const [year, month, day] = String(value).split("-").map(Number);
    if (!year || !month || !day) return value;
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(lang === "he" ? "he-IL" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const onRemove = async (id) => {
    setBusyId(id);
    try {
      await remove({ data: { id } });
      await router.invalidate();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mt-5">
      <h2 className="font-heading text-lg text-foreground">{t("history.title")}</h2>
      <p className="mt-0.5 text-xs text-muted-foreground">{t("history.subtitle")}</p>

      {adoptions.length === 0 ? (
        <p className="mt-2 rounded-2xl border border-dashed border-border p-4 text-[12.5px] leading-relaxed text-muted-foreground">
          {t("history.empty")}
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {adoptions.map((adoption) => (
            <li
              key={adoption.id}
              className="flex items-start gap-3 rounded-2xl border border-border bg-card p-2.5"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image
                  src={adoption.photo_url}
                  alt={tr(adoption, "pet_name")}
                  className="h-14 w-14 object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{tr(adoption, "pet_name")}</p>
                <p className="text-[11.5px] text-muted-foreground">
                  {formatDate(adoption.adopted_date)}
                  {tr(adoption, "rescue_name") ? ` · ${tr(adoption, "rescue_name")}` : ""}
                </p>
                {adoption.notes ? (
                  <p className="mt-1 text-[11.5px] leading-relaxed text-foreground/80">{adoption.notes}</p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => onRemove(adoption.id)}
                disabled={busyId === adoption.id}
                aria-label={t("history.remove")}
                title={t("history.remove")}
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}