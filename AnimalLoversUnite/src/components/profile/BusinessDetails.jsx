import { useState } from "react";
import { BadgeCheck, Pencil } from "lucide-react";
import BusinessForm from "@/components/profile/BusinessForm";
import { useLanguage } from "@/lib/i18n";

export default function BusinessDetails({ profile, onSaved }) {
  const { t } = useLanguage();
  const [editing, setEditing] = useState(false);

  const registered = Boolean(profile?.business_name && profile?.license_number && profile?.contact_phone);

  if (editing) {
    return (
      <div className="mt-3">
        <BusinessForm
          profile={profile}
          onSaved={() => {
            setEditing(false);
            onSaved?.();
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-3xl border border-border/70 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <BadgeCheck className="h-3.5 w-3.5 text-accent" />
            {t(registered ? "biz.registered" : "biz.missing")}
          </span>
          {registered ? (
            <>
              <p className="mt-1 truncate font-heading text-base text-foreground">{profile.business_name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground" dir="ltr">
                {t("biz.license")}: {profile.license_number} · {profile.contact_phone}
              </p>
            </>
          ) : (
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t("biz.missing.body")}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="flex shrink-0 items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
        >
          <Pencil className="h-3 w-3" />
          {t("biz.edit")}
        </button>
      </div>
    </div>
  );
}