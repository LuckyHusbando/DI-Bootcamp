import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveBusinessDetails } from "@/lib/server-fns";
import { useLanguage } from "@/lib/i18n";

export default function BusinessForm({ profile, onSaved, onCancel }) {
  const { t } = useLanguage();
  const save = useServerFn(saveBusinessDetails);
  const [values, setValues] = useState({
    business_name: profile?.business_name ?? "",
    license_number: profile?.license_number ?? "",
    contact_phone: profile?.contact_phone ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (key) => (event) => setValues((prev) => ({ ...prev, [key]: event.target.value }));
  const ready = Boolean(
    values.business_name.trim() && values.license_number.trim() && values.contact_phone.trim(),
  );

  const submit = async (event) => {
    event.preventDefault();
    if (!ready || saving) return;
    setSaving(true);
    setError(null);
    try {
      await save({ data: values });
      onSaved?.();
    } catch {
      setError(t("biz.error"));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-3xl border border-border/70 bg-card p-5">
      <label className="block">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("biz.name")}</span>
        <Input
          value={values.business_name}
          onChange={set("business_name")}
          maxLength={80}
          className="mt-1.5"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("biz.license")}</span>
          <Input
            value={values.license_number}
            onChange={set("license_number")}
            maxLength={40}
            dir="ltr"
            className="mt-1.5"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("biz.phone")}</span>
          <Input
            type="tel"
            value={values.contact_phone}
            onChange={set("contact_phone")}
            maxLength={30}
            dir="ltr"
            className="mt-1.5"
          />
        </label>
      </div>

      {error && <p className="text-xs font-semibold text-destructive">{error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={!ready || saving} className="flex-1 rounded-full">
          {t(saving ? "biz.saving" : "biz.save")}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="rounded-full">
            {t("biz.cancel")}
          </Button>
        )}
      </div>
    </form>
  );
}