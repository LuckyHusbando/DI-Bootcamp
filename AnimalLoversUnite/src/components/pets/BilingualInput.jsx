import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function BilingualInput({
  label,
  valueEn,
  valueHe,
  onChangeEn,
  onChangeHe,
  multiline = false,
  maxLength = 1200,
}) {
  const Field = multiline ? Textarea : Input;

  return (
    <div>
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
        <Field
          value={valueEn}
          onChange={(event) => onChangeEn(event.target.value)}
          placeholder="English"
          dir="ltr"
          maxLength={maxLength}
          rows={multiline ? 3 : undefined}
        />
        <Field
          value={valueHe}
          onChange={(event) => onChangeHe(event.target.value)}
          placeholder="עברית"
          dir="rtl"
          maxLength={maxLength}
          rows={multiline ? 3 : undefined}
        />
      </div>
    </div>
  );
}