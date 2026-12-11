import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FormSection from "@/components/pets/FormSection";
import BilingualInput from "@/components/pets/BilingualInput";
import OptionRow from "@/components/pets/OptionRow";
import PhotoField from "@/components/pets/PhotoField";
import { useLanguage } from "@/lib/i18n";

const initialValues = (rescueName, contactPhone) => ({
  name_en: "",
  name_he: "",
  species: "dog",
  gender: "female",
  size: "medium",
  breed_en: "",
  breed_he: "",
  age_years: "",
  age_months: "",
  availability: "adoption",
  status: "available",
  neighborhood_en: "",
  neighborhood_he: "",
  description_en: "",
  description_he: "",
  care_needs_en: "",
  care_needs_he: "",
  photo_url: "",
  rescue_name_en: rescueName,
  rescue_name_he: rescueName,
  rescue_type: "rescue",
  rescue_phone: contactPhone,
  rescue_whatsapp: "",
  rescue_email: "",
  good_with_kids: false,
  vaccinated: true,
  neutered: false,
});

export default function PetForm({ defaultRescueName, defaultContactPhone = "", onPublish }) {
  const { t } = useLanguage();
  const [values, setValues] = useState(() => initialValues(defaultRescueName, defaultContactPhone));
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState(null);

  const set = (key) => (value) => setValues((prev) => ({ ...prev, [key]: value }));
  const toggle = (key) => () => setValues((prev) => ({ ...prev, [key]: !prev[key] }));
  const ready = Boolean(values.name_en.trim() && values.name_he.trim() && values.photo_url);

  const submit = async (event) => {
    event.preventDefault();
    if (!ready || publishing) return;
    setPublishing(true);
    setError(null);

    const payload = { ...values };
    payload.age_years = values.age_years === "" ? undefined : Number(values.age_years);
    payload.age_months = values.age_months === "" ? undefined : Number(values.age_months);
    Object.keys(payload).forEach((key) => {
      if (payload[key] === "") delete payload[key];
    });

    try {
      await onPublish(payload);
    } catch {
      setError(t("addpet.error"));
      setPublishing(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <FormSection title={t("addpet.section.animal")}>
        <BilingualInput
          label={t("addpet.name")}
          valueEn={values.name_en}
          valueHe={values.name_he}
          onChangeEn={set("name_en")}
          onChangeHe={set("name_he")}
          maxLength={40}
        />
        <OptionRow
          label={t("addpet.species")}
          value={values.species}
          onChange={set("species")}
          options={[
            { value: "dog", label: t("addpet.dog") },
            { value: "cat", label: t("addpet.cat") },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <OptionRow
            label={t("addpet.gender")}
            value={values.gender}
            onChange={set("gender")}
            options={[
              { value: "male", label: t("pet.male") },
              { value: "female", label: t("pet.female") },
            ]}
          />
          <OptionRow
            label={t("addpet.size")}
            value={values.size}
            onChange={set("size")}
            options={[
              { value: "small", label: t("pet.small") },
              { value: "medium", label: t("pet.medium") },
              { value: "large", label: t("pet.large") },
            ]}
          />
        </div>
        <BilingualInput
          label={t("addpet.breed")}
          valueEn={values.breed_en}
          valueHe={values.breed_he}
          onChangeEn={set("breed_en")}
          onChangeHe={set("breed_he")}
          maxLength={60}
        />
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("addpet.age.years")}
            </span>
            <Input
              type="number"
              min="0"
              max="30"
              value={values.age_years}
              onChange={(event) => set("age_years")(event.target.value)}
              className="mt-1.5"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("addpet.age.months")}
            </span>
            <Input
              type="number"
              min="0"
              max="11"
              value={values.age_months}
              onChange={(event) => set("age_months")(event.target.value)}
              className="mt-1.5"
            />
          </label>
        </div>
      </FormSection>

      <FormSection title={t("addpet.section.home")}>
        <OptionRow
          label={t("addpet.availability")}
          value={values.availability}
          onChange={set("availability")}
          options={[
            { value: "adoption", label: t("badge.adoption") },
            { value: "fostering", label: t("badge.fostering") },
            { value: "both", label: t("badge.both") },
          ]}
        />
        <OptionRow
          label={t("addpet.status")}
          value={values.status}
          onChange={set("status")}
          options={[
            { value: "available", label: t("status.available") },
            { value: "in_foster", label: t("status.in_foster") },
            { value: "adopted", label: t("status.adopted") },
          ]}
        />
        <BilingualInput
          label={t("addpet.neighborhood")}
          valueEn={values.neighborhood_en}
          valueHe={values.neighborhood_he}
          onChangeEn={set("neighborhood_en")}
          onChangeHe={set("neighborhood_he")}
          maxLength={60}
        />
      </FormSection>

      <FormSection title={t("addpet.section.story")}>
        <BilingualInput
          label={t("addpet.description")}
          valueEn={values.description_en}
          valueHe={values.description_he}
          onChangeEn={set("description_en")}
          onChangeHe={set("description_he")}
          multiline
        />
        <BilingualInput
          label={t("addpet.care")}
          valueEn={values.care_needs_en}
          valueHe={values.care_needs_he}
          onChangeEn={set("care_needs_en")}
          onChangeHe={set("care_needs_he")}
          multiline
          maxLength={600}
        />
      </FormSection>

      <FormSection title={t("addpet.section.photo")}>
        <PhotoField value={values.photo_url} onChange={set("photo_url")} />
      </FormSection>

      <FormSection title={t("addpet.section.contact")}>
        <BilingualInput
          label={t("addpet.rescueName")}
          valueEn={values.rescue_name_en}
          valueHe={values.rescue_name_he}
          onChangeEn={set("rescue_name_en")}
          onChangeHe={set("rescue_name_he")}
          maxLength={80}
        />
        <OptionRow
          label={t("addpet.rescueType")}
          value={values.rescue_type}
          onChange={set("rescue_type")}
          options={[
            { value: "rescue", label: t("contact.rescue") },
            { value: "municipal", label: t("contact.municipal") },
          ]}
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("addpet.phone")}</span>
            <Input
              type="tel"
              dir="ltr"
              value={values.rescue_phone}
              onChange={(event) => set("rescue_phone")(event.target.value)}
              className="mt-1.5"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("addpet.whatsapp")}
            </span>
            <Input
              type="tel"
              dir="ltr"
              value={values.rescue_whatsapp}
              onChange={(event) => set("rescue_whatsapp")(event.target.value)}
              className="mt-1.5"
            />
          </label>
        </div>
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {t("addpet.email")}
          </span>
          <Input
            type="email"
            dir="ltr"
            value={values.rescue_email}
            onChange={(event) => set("rescue_email")(event.target.value)}
            className="mt-1.5"
          />
        </label>
        <p className="text-xs text-muted-foreground">{t("addpet.contact.hint")}</p>
      </FormSection>

      <FormSection title={t("addpet.section.traits")}>
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: "good_with_kids", label: t("pet.goodWithKids") },
            { key: "vaccinated", label: t("pet.vaccinated") },
            { key: "neutered", label: t("pet.neutered") },
          ].map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={toggle(key)}
              aria-pressed={values[key]}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${
                values[key]
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-accent/50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </FormSection>

      {error && <p className="text-xs font-semibold text-destructive">{error}</p>}
      {!ready && <p className="text-xs text-muted-foreground">{t("addpet.required")}</p>}

      <Button type="submit" disabled={!ready || publishing} className="w-full rounded-full">
        {t(publishing ? "addpet.publishing" : "addpet.submit")}
      </Button>
    </form>
  );
}