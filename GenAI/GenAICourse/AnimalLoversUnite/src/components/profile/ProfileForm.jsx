import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import RolePicker from "@/components/profile/RolePicker";
import { useLanguage } from "@/lib/i18n";

export default function ProfileForm({ profile, initialName, email, onSave, onCancel }) {
  const { t } = useLanguage();
  const [fullName, setFullName] = useState(initialName);
  const [userType, setUserType] = useState(profile?.user_type ?? "adopter");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    if (!fullName.trim() || saving) return;
    setSaving(true);
    setError(null);
    try {
      await onSave({ full_name: fullName.trim(), user_type: userType });
    } catch {
      setError(t("profile.error"));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-3xl border border-border/70 bg-card p-5 sm:p-6">
      <h2 className="font-heading text-lg text-foreground">
        {t(profile ? "profile.edit.title" : "profile.complete.title")}
      </h2>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{t("profile.complete.body")}</p>

      <label htmlFor="profile-name" className="mt-5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("profile.name")}
      </label>
      <Input
        id="profile-name"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        placeholder={t("profile.name.placeholder")}
        maxLength={80}
        className="mt-1.5"
      />

      <label htmlFor="profile-email" className="mt-4 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("profile.email")}
      </label>
      <Input id="profile-email" value={email} readOnly disabled className="mt-1.5 bg-muted/50" />

      <span className="mt-4 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {t("profile.role")}
      </span>
      <div className="mt-1.5">
        <RolePicker value={userType} onChange={setUserType} />
      </div>

      {error && <p className="mt-3 text-xs font-semibold text-destructive">{error}</p>}

      <div className="mt-5 flex gap-2">
        <Button type="submit" disabled={saving || !fullName.trim()} className="flex-1 rounded-full sm:flex-none sm:px-6">
          {t(saving ? "profile.saving" : "profile.save")}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel} className="rounded-full">
            {t("profile.cancel")}
          </Button>
        )}
      </div>
    </form>
  );
}