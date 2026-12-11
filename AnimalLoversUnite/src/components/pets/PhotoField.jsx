import { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n";

export default function PhotoField({ value, onChange }) {
  const { t } = useLanguage();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(file_url);
    } catch {
      setError(t("addpet.photo.error"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      {value ? (
        <div className="overflow-hidden rounded-2xl border border-border">
          <Image src={value} alt="" className="h-44 w-full object-cover sm:h-56" fittingType="fill" />
        </div>
      ) : null}

      <input ref={inputRef} type="file" accept="image/*" onChange={pick} className="hidden" />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="mt-2 w-full rounded-full"
      >
        {uploading ? t("addpet.photo.uploading") : t(value ? "addpet.photo.change" : "addpet.photo.upload")}
      </Button>

      {error ? (
        <p className="mt-1.5 text-xs font-semibold text-destructive">{error}</p>
      ) : (
        <p className="mt-1.5 text-xs text-muted-foreground">{t("addpet.photo.hint")}</p>
      )}
    </div>
  );
}