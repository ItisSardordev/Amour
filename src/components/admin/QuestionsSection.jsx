import { Plus, Trash2 } from "lucide-react";
import { Field, GhostButton, SectionCard, TextInput, ToggleRow } from "@/components/admin/AdminBits";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TYPES = [
  { value: "choice", label: "Варианты" },
  { value: "choice_text", label: "Варианты + свой ответ" },
  { value: "text", label: "Свободный текст" },
];

function newQuestion() {
  return {
    id: `q-${Date.now().toString(36)}`,
    text: "Новый вопрос",
    type: "choice",
    options: ["Вариант 1", "Вариант 2"],
    required: false,
    enabled: true,
  };
}

export function QuestionsSection({ draft, onChange }) {
  const questions = draft.questions;

  function update(index, patch) {
    onChange(questions.map((question, i) => (i === index ? { ...question, ...patch } : question)));
  }

  return (
    <SectionCard
      title="Дополнительные вопросы"
      description="Варианты, свободный текст или оба сразу. Вопросы идут после выбора места."
      action={
        <GhostButton onClick={() => onChange([...questions, newQuestion()])}>
          <Plus className="h-3.5 w-3.5" /> Вопрос
        </GhostButton>
      }
    >
      {questions.length ? (
        <div className="space-y-3">
          {questions.map((question, index) => (
            <div key={question.id} className="rounded-xl border border-primary/10 bg-background/60 p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1 space-y-3">
                  <Field label={`Вопрос ${index + 1}`}>
                    <TextInput
                      value={question.text}
                      onChange={(e) => update(index, { text: e.target.value })}
                    />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Тип ответа">
                      <Select value={question.type} onValueChange={(value) => update(index, { type: value })}>
                        <SelectTrigger className="h-10 bg-background/70">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <div className="flex items-end">
                      <div className="w-full">
                        <ToggleRow
                          label="Обязательный"
                          checked={question.required}
                          onChange={(value) => update(index, { required: value })}
                        />
                      </div>
                    </div>
                  </div>
                  {question.type !== "text" ? (
                    <Field label="Варианты" hint="Каждый вариант с новой строки.">
                      <Textarea
                        rows={3}
                        value={(question.options || []).join("\n")}
                        onChange={(e) =>
                          update(index, {
                            options: e.target.value
                              .split("\n")
                              .map((line) => line.trim())
                              .filter(Boolean),
                          })
                        }
                        className="bg-background/70"
                      />
                    </Field>
                  ) : null}
                  <ToggleRow
                    label="Показывать вопрос"
                    checked={question.enabled !== false}
                    onChange={(value) => update(index, { enabled: value })}
                  />
                </div>
                <button
                  type="button"
                  aria-label="Удалить вопрос"
                  onClick={() => onChange(questions.filter((_, i) => i !== index))}
                  className="mt-1 rounded-md p-1.5 text-primary/35 transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-primary/20 px-4 py-8 text-center text-[12px] text-foreground/45">
          Вопросов пока нет. Шаг с вопросами будет пропущен.
        </p>
      )}
    </SectionCard>
  );
}