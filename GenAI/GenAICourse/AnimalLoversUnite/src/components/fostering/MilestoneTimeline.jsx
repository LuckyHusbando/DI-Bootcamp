import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n";
import { formatDay } from "@/lib/format";

// Milestones grouped by pet, newest first, each pet with its own timeline.
export default function MilestoneTimeline({ milestones }) {
  const { t } = useLanguage();

  const groups = useMemo(() => {
    const map = new Map();
    milestones.forEach((item) => {
      const group =
        map.get(item.pet_id) ??
        { pet_id: item.pet_id, pet_name: item.pet_name, pet_photo_url: item.pet_photo_url, items: [] };
      group.items.push(item);
      map.set(item.pet_id, group);
    });
    return [...map.values()];
  }, [milestones]);

  return (
    <div className="space-y-3">
      {groups.map((group) => (
        <div key={group.pet_id} className="rounded-3xl border border-border/70 bg-card p-3.5 sm:p-4">
          <div className="flex items-center gap-2.5">
            <Image
              src={group.pet_photo_url}
              alt={group.pet_name}
              fittingType="fill"
              className="h-12 w-12 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-heading text-base leading-tight text-foreground">{group.pet_name}</p>
              <p className="text-[11px] text-muted-foreground">
                {t("fostering.count", { n: group.items.length })}
              </p>
            </div>
            <Link
              to="/pets/$petId"
              params={{ petId: group.pet_id }}
              className="shrink-0 rounded-full bg-secondary px-3 py-1.5 text-[11.5px] font-semibold text-secondary-foreground transition hover:bg-primary hover:text-primary-foreground"
            >
              {t("fostering.open")}
            </Link>
          </div>

          <ol className="mt-3 space-y-2.5 border-s border-border/70 ps-3.5">
            {group.items.map((item) => (
              <li key={item.id} className="relative">
                <span className="absolute -start-[18px] top-1.5 h-2 w-2 rounded-full bg-primary" />
                <p className="text-[11px] text-muted-foreground">{formatDay(item.created_date)}</p>
                {item.title ? (
                  <p className="font-heading text-[15px] leading-tight text-foreground">{item.title}</p>
                ) : null}
                <p className="mt-0.5 whitespace-pre-line text-[13px] leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}