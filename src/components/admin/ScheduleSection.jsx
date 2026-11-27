import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Field, GhostButton, SectionCard, TextInput } from "@/components/admin/AdminBits";
import { formatDateRu, shortDateRu, todayIso, weekdayRu } from "@/lib/invitationDefaults";

export function ScheduleSection({ draft, onDatesChange, onTimesChange }) {
  const [dateValue, setDateValue] = useState("");
  const [timeValue, setTimeValue] = useState("");

  function addDate() {
    if (!dateValue) return;
    if (draft.available_dates.includes(dateValue)) return;
    onDatesChange([...draft.available_dates, dateValue].sort());
    setDateValue("");
  }

  function addTime() {
    if (!timeValue) return;
    if (draft.time_slots.includes(timeValue)) return;
    onTimesChange([...draft.time_slots, timeValue].sort());
    setTimeValue("");
  }

  return (
    <div className="space-y-4">
      <SectionCard
        title="Доступные дни"
        description="Приглашённый увидит только эти даты в календаре."
      >
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Добавить день">
            <TextInput type="date" min={todayIso()} value={dateValue} onChange={(e) => setDateValue(e.target.value)} />
          </Field>
          <GhostButton onClick={addDate} className="mb-0.5 h-10 px-4">
            <Plus className="h-3.5 w-3.5" /> Добавить
          </GhostButton>
        </div>

        {draft.available_dates.length ? (
          <div className="flex flex-wrap gap-2">
            {draft.available_dates.map((iso) => {
              const parts = shortDateRu(iso);
              return (
                <span
                  key={iso}
                  className="group inline-flex items-center gap-2 rounded-xl border border-primary/15 bg-background/70 px-3 py-2 text-[12px] text-primary"
                >
                  <span className="font-display text-base leading-none">{parts.day}</span>
                  <span className="text-primary/60">
                    {parts.month} · {weekdayRu(iso)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Удалить ${formatDateRu(iso)}`}
                    onClick={() => onDatesChange(draft.available_dates.filter((item) => item !== iso))}
                    className="text-primary/35 transition-colors hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-primary/20 px-4 py-6 text-center text-[12px] text-foreground/45">
            Пока нет ни одного дня. Без дат шаг календаря будет пропущен.
          </p>
        )}
      </SectionCard>

      <SectionCard title="Время встречи" description="Короткие слоты, из которых выбирают один.">
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Добавить время">
            <TextInput type="time" value={timeValue} onChange={(e) => setTimeValue(e.target.value)} />
          </Field>
          <GhostButton onClick={addTime} className="mb-0.5 h-10 px-4">
            <Plus className="h-3.5 w-3.5" /> Добавить
          </GhostButton>
        </div>

        {draft.time_slots.length ? (
          <div className="flex flex-wrap gap-2">
            {draft.time_slots.map((slot) => (
              <span
                key={slot}
                className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/70 px-3.5 py-1.5 text-[12px] text-primary"
              >
                {slot}
                <button
                  type="button"
                  aria-label={`Удалить ${slot}`}
                  onClick={() => onTimesChange(draft.time_slots.filter((item) => item !== slot))}
                  className="text-primary/35 transition-colors hover:text-destructive"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-primary/20 px-4 py-6 text-center text-[12px] text-foreground/45">
            Добавьте хотя бы одно время.
          </p>
        )}
      </SectionCard>
    </div>
  );
}