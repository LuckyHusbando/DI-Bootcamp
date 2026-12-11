import { Link } from "@tanstack/react-router";
import { BellRing } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n";

// The saved pets whose journey moved on since they were saved.
export default function StatusChanges({ changes }) {
  const { t, tr } = useLanguage();

  if (changes.length === 0) return null;

  return (
    <div className="mb-3 rounded-3xl border border-primary/25 bg-primary/5 p-3.5">
      <h2 className="flex items-center gap-1.5 font-heading text-base text-foreground">
        <BellRing className="h-4 w-4 text-primary" /> {t("saved.changed.title")}
      </h2>
      <ul className="mt-2 space-y-2">
        {changes.map(({ pet, status }) => (
          <li key={pet.id}>
            <Link
              to="/pets/$petId"
              params={{ petId: pet.id }}
              className="flex items-start gap-2.5 rounded-2xl bg-card/70 p-2 transition hover:bg-card"
            >
              <Image
                src={pet.photo_url}
                alt={tr(pet, "name")}
                fittingType="fill"
                className="h-11 w-11 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="text-[12.5px] leading-relaxed text-foreground">
                  {t(`saved.changed.${status}`, { name: tr(pet, "name") })}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">{t(`status.${status}`)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}