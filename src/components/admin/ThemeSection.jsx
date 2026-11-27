import { Field, SectionCard, TextInput } from "@/components/admin/AdminBits";
import { THEME_PRESETS } from "@/lib/invitationDefaults";

const COLOR_FIELDS = [
  { key: "accent", label: "Акцент" },
  { key: "background", label: "Фон" },
  { key: "surface", label: "Карточки" },
  { key: "text", label: "Текст" },
];

const BUTTON_FIELDS = [
  { key: "start", label: "Открыть письмо" },
  { key: "yes", label: "Согласие" },
  { key: "no", label: "Отказ" },
  { key: "next", label: "Далее" },
  { key: "back", label: "Назад" },
  { key: "submit", label: "Отправить" },
];

export function ThemeSection({ draft, onChange }) {
  function setColor(key, value) {
    onChange({ ...draft.theme, [key]: value });
  }

  return (
    <div className="space-y-4">
      <SectionCard title="Палитра" description="Цвета применяются к публичной странице приглашения.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLOR_FIELDS.map((field) => (
            <Field key={field.key} label={field.label}>
              <div className="flex items-center gap-2 rounded-lg border border-primary/15 bg-background/70 p-1.5">
                <input
                  type="color"
                  value={draft.theme[field.key]}
                  onChange={(e) => setColor(field.key, e.target.value)}
                  className="h-8 w-8 cursor-pointer rounded-md border-0 bg-transparent p-0"
                  aria-label={field.label}
                />
                <span className="font-mono text-[11px] uppercase text-foreground/60">{draft.theme[field.key]}</span>
              </div>
            </Field>
          ))}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => onChange({ ...preset.theme })}
              className="flex items-center gap-3 rounded-xl border border-primary/10 bg-background/60 px-3 py-2.5 text-left transition-colors hover:border-primary/35"
            >
              <span className="flex gap-1">
                {[preset.theme.background, preset.theme.accent, preset.theme.surface].map((color) => (
                  <span key={color} className="h-5 w-5 rounded-full border border-black/5" style={{ background: color }} />
                ))}
              </span>
              <span className="text-[12px] text-foreground/70">{preset.name}</span>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Тексты кнопок" description="Короткие подписи, которые видит приглашённый.">
        <div className="grid gap-3 sm:grid-cols-2">
          {BUTTON_FIELDS.map((field) => (
            <Field key={field.key} label={field.label}>
              <TextInput
                value={draft.button_labels[field.key] || ""}
                onChange={(e) => onChange({ ...draft.button_labels, [field.key]: e.target.value })}
              />
            </Field>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}