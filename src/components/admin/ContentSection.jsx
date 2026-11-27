import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Field, SectionCard, TextInput } from "@/components/admin/AdminBits";
import { ImageField } from "@/components/admin/ImageField";
import { Textarea } from "@/components/ui/textarea";

export function ContentSection({ draft, setField }) {
  const link = `${typeof window === "undefined" ? "" : window.location.origin}/i/${draft.slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Ссылка скопирована");
    } catch {
      toast.error("Не удалось скопировать ссылку");
    }
  }

  return (
    <div className="space-y-4">
      <SectionCard title="Письмо" description="Первое, что увидит приглашённый после конверта.">
        <Field label="Заголовок">
          <TextInput value={draft.title} onChange={(e) => setField("title", e.target.value)} />
        </Field>
        <Field label="Надзаголовок">
          <TextInput
            value={draft.subtitle}
            onChange={(e) => setField("subtitle", e.target.value)}
            placeholder="маленькое приглашение"
          />
        </Field>
        <Field label="Вступительный текст">
          <Textarea
            rows={5}
            value={draft.intro_text}
            onChange={(e) => setField("intro_text", e.target.value)}
            className="bg-background/70"
          />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Имя отправителя">
            <TextInput value={draft.sender_name} onChange={(e) => setField("sender_name", e.target.value)} />
          </Field>
          <Field label="Подпись">
            <TextInput
              value={draft.sender_signature}
              onChange={(e) => setField("sender_signature", e.target.value)}
            />
          </Field>
        </div>
        <ImageField
          label="Обложка"
          value={draft.cover_image_url}
          onChange={(value) => setField("cover_image_url", value)}
          aspect="aspect-[16/9]"
        />
      </SectionCard>

      <SectionCard title="Финальные экраны" description="Проверка ответов и благодарность после отправки.">
        <Field label="Заголовок проверки">
          <TextInput value={draft.review_title} onChange={(e) => setField("review_title", e.target.value)} />
        </Field>
        <Field label="Текст проверки">
          <TextInput value={draft.review_text} onChange={(e) => setField("review_text", e.target.value)} />
        </Field>
        <Field label="Заголовок благодарности">
          <TextInput value={draft.thanks_title} onChange={(e) => setField("thanks_title", e.target.value)} />
        </Field>
        <Field label="Текст благодарности">
          <Textarea
            rows={3}
            value={draft.thanks_text}
            onChange={(e) => setField("thanks_text", e.target.value)}
            className="bg-background/70"
          />
        </Field>
      </SectionCard>

      <SectionCard title="Публичная ссылка" description="Адрес не меняется, пока вы сами его не измените.">
        <Field label="Адрес" hint="Только латиница, цифры и дефис. Например: vecher-dlya-dvoih">
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-mono text-[12px] text-foreground/40">/i/</span>
            <TextInput
              value={draft.slug}
              onChange={(e) =>
                setField(
                  "slug",
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, "-")
                    .replace(/-+/g, "-"),
                )
              }
            />
          </div>
        </Field>
        <div className="flex flex-wrap items-center gap-2">
          <span className="max-w-full truncate rounded-lg bg-secondary/60 px-3 py-2 font-mono text-[11px] text-foreground/60">
            {link}
          </span>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-3 py-1.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45"
          >
            <Copy className="h-3 w-3" /> Копировать
          </button>
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-3 py-1.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45"
          >
            <ExternalLink className="h-3 w-3" /> Открыть
          </a>
        </div>
      </SectionCard>
    </div>
  );
}