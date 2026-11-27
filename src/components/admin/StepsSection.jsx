import { ArrowDown, ArrowUp } from "lucide-react";
import { STEP_LABELS } from "@/lib/invitationDefaults";
import { Field, SectionCard, TextInput, ToggleRow } from "@/components/admin/AdminBits";
import { Textarea } from "@/components/ui/textarea";

export function StepsSection({ draft, onChange }) {
  const steps = draft.steps;

  function update(index, patch) {
    onChange(steps.map((step, i) => (i === index ? { ...step, ...patch } : step)));
  }

  function move(index, direction) {
    const next = [...steps];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="space-y-4">
      <SectionCard
        title="Порядок шагов"
        description="Экраны идут сверху вниз. Выключенный шаг пропускается, но текст сохраняется."
      >
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div key={step.key} className="rounded-xl border border-primary/10 bg-background/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg text-primary/30">{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-[12px] uppercase tracking-widest-sm text-primary/70">
                    {STEP_LABELS[step.key] || step.key}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Выше"
                    className="rounded-md p-1.5 text-primary/50 transition-colors hover:bg-primary/10 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === steps.length - 1}
                    aria-label="Ниже"
                    className="rounded-md p-1.5 text-primary/50 transition-colors hover:bg-primary/10 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-3">
                <Field label="Заголовок шага">
                  <TextInput value={step.title} onChange={(e) => update(index, { title: e.target.value })} />
                </Field>
                <Field label="Текст шага">
                  <Textarea
                    rows={2}
                    value={step.text}
                    onChange={(e) => update(index, { text: e.target.value })}
                    className="bg-background/70"
                  />
                </Field>
                <ToggleRow
                  label="Показывать шаг"
                  checked={step.enabled !== false}
                  onChange={(value) => update(index, { enabled: value })}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-foreground/40">
          Экран проверки ответов добавляется автоматически последним и не редактируется.
        </p>
      </SectionCard>
    </div>
  );
}