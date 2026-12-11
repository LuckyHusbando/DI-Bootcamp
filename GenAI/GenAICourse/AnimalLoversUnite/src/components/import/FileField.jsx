import { useRef } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

// One file field: a button that opens the picker plus what is currently chosen.
export default function FileField({ label, hint, accept, multiple = false, summary, onFiles }) {
  const input = useRef(null);

  const handleChange = (event) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length) onFiles(files);
    event.target.value = "";
  };

  return (
    <div>
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" onClick={() => input.current?.click()} className="rounded-full">
          <Upload className="h-4 w-4" />
          {label}
        </Button>
        {summary ? <span className="text-xs font-semibold text-foreground">{summary}</span> : null}
      </div>
      {hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />
    </div>
  );
}