import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import OptionRow from "@/components/pets/OptionRow";
import { useLanguage } from "@/lib/i18n";
import { saveAlertPreference } from "@/lib/server-fns";

// What the member is looking for. Saved once, reused to flag new listings.
export default function AlertPreferences({ preference }) {
  const { t } = useLanguage();
  const router = useRouter();
  const save = useServerFn(saveAlertPreference);

  const [form, setForm] = useState({
    species: preference?.species ?? "any",
    size: preference?.size ?? "any",
    availability: preference?.availability ?? "any",
    active: preference?.active ?? true,
  });
  const [status, setStatus] = useState("idle");

  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    if (status === "saving") return;
    setStatus("saving");
    try {
      await save({ data: form });
      setStatus("idle");
      toast.success(t("alerts.saved"));
      await router.invalidate();
    } catch {
      setStatus("error");
    }
  };

  const speciesOptions = [
    { value: "any", label: t("alerts.any") },
    { value: "dog", label: t("addpet.dog") },
    { value: "cat", label: t("addpet.cat") },
  ];
  const sizeOptions = [
    { value: "any", label: t("alerts.any") },
    { value: "small", label: t("pet.small") },
    { value: "medium", label: t("pet.medium") },
    { value: "large", label: t("pet.large") },
  ];
  const availabilityOptions = [
    { value: "any", label: t("alerts.any") },
    { value: "adoption", label: t("badge.adoption") },
    { value: "fostering", label: t("badge.fostering") },
  ];

  return (
    <div className="rounded-3xl border border-border/70 bg-card p-4 sm:p-5">
      <div className="space-y-3.5">
        <OptionRow label={t("alerts.species")} options={speciesOptions} value={form.species} onChange={set("species")} />
        <OptionRow label={t("alerts.size")} options={sizeOptions} value={form.size} onChange={set("size")} />
        <OptionRow
          label={t("alerts.availability")}
          options={availabilityOptions}
          value={form.availability}
          onChange={set("availability")}
        />

        <label className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 px-3 py-2">
          <span className="text-[13px] text-foreground">{t("alerts.active")}</span>
          <Switch checked={form.active} onCheckedChange={set("active")} />
        </label>

        {status === "error" ? <p className="text-xs font-semibold text-destructive">{t("alerts.error")}</p> : null}

        <Button type="button" onClick={submit} disabled={status === "saving"} className="w-full rounded-full">
          {t(status === "saving" ? "alerts.saving" : "alerts.save")}
        </Button>
      </div>
    </div>
  );
}