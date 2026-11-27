import { Plus, Trash2 } from "lucide-react";
import { Field, GhostButton, SectionCard, TextInput } from "@/components/admin/AdminBits";
import { ImageField } from "@/components/admin/ImageField";
import { Textarea } from "@/components/ui/textarea";

function newPlace() {
  return {
    id: `p-${Date.now().toString(36)}`,
    name: "Новое место",
    description: "",
    address: "",
    image_url: "",
  };
}

export function PlacesSection({ draft, onChange }) {
  const places = draft.places;

  function update(index, patch) {
    onChange(places.map((place, i) => (i === index ? { ...place, ...patch } : place)));
  }

  return (
    <SectionCard
      title="Места встречи"
      description="Карточки с фотографиями. Приглашённый может выбрать своё место вместо предложенных."
      action={
        <GhostButton onClick={() => onChange([...places, newPlace()])}>
          <Plus className="h-3.5 w-3.5" /> Место
        </GhostButton>
      }
    >
      {places.length ? (
        <div className="space-y-4">
          {places.map((place, index) => (
            <div key={place.id} className="rounded-xl border border-primary/10 bg-background/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[10px] uppercase tracking-widest-sm text-primary/45">
                  Место {index + 1}
                </span>
                <button
                  type="button"
                  aria-label="Удалить место"
                  onClick={() => onChange(places.filter((_, i) => i !== index))}
                  className="rounded-md p-1.5 text-primary/35 transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 space-y-3">
                <ImageField
                  label="Фотография"
                  value={place.image_url}
                  onChange={(value) => update(index, { image_url: value })}
                  aspect="aspect-[16/9]"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Название">
                    <TextInput value={place.name} onChange={(e) => update(index, { name: e.target.value })} />
                  </Field>
                  <Field label="Адрес">
                    <TextInput value={place.address} onChange={(e) => update(index, { address: e.target.value })} />
                  </Field>
                </div>
                <Field label="Описание">
                  <Textarea
                    rows={2}
                    value={place.description}
                    onChange={(e) => update(index, { description: e.target.value })}
                    className="bg-background/70"
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-primary/20 px-4 py-8 text-center text-[12px] text-foreground/45">
          Пока нет мест. Приглашённый сможет предложить своё.
        </p>
      )}
    </SectionCard>
  );
}