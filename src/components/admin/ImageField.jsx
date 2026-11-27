import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { uploadInvitationImage } from "@/lib/server-fns";
import { Image } from "@/components/ui/image";
import { Field } from "@/components/admin/AdminBits";
import { Input } from "@/components/ui/input";

export function ImageField({ label, value, onChange, aspect = "aspect-[16/10]" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { file_url } = await uploadInvitationImage({ data: formData });
      onChange(file_url);
    } catch (err) {
      setError(err.message || "Не удалось загрузить изображение");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <Field label={label} hint="Можно загрузить файл или вставить ссылку.">
      <div className="space-y-2">
        {value ? (
          <div className={`relative overflow-hidden rounded-xl border border-primary/10 ${aspect}`}>
            <Image src={value} alt="" fittingType="fill" className="h-full w-full" />
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Удалить изображение"
              className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 text-primary/70 shadow transition-colors hover:text-destructive"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-primary/25 bg-background/50 text-[11px] uppercase tracking-widest-sm text-primary/45 transition-colors hover:border-primary/50 hover:text-primary/70 ${aspect}`}
          >
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
            {uploading ? "Загрузка" : "Загрузить"}
          </button>
        )}
        <div className="flex gap-2">
          <Input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://…"
            className="h-9 bg-background/70 text-[12px]"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="shrink-0 rounded-lg border border-primary/20 px-3 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45 disabled:opacity-40"
          >
            Файл
          </button>
        </div>
        {error ? <p className="text-[11px] text-destructive">{error}</p> : null}
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      </div>
    </Field>
  );
}