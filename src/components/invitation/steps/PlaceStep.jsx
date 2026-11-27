import { Check, MapPin } from "lucide-react";
import { Image } from "@/components/ui/image";

export function PlaceStep({ theme, places, value, customPlace, onChange, onCustomChange }) {
  return (
    <div className="space-y-3">
      {places.map((place) => {
        const selected = value === place.id;
        return (
          <button
            key={place.id}
            type="button"
            onClick={() => {
              onChange(place.id);
              onCustomChange("");
            }}
            className="group flex w-full items-stretch gap-0 overflow-hidden rounded-3xl border text-left transition-all duration-300 hover:-translate-y-0.5"
            style={{
              backgroundColor: theme.surface,
              borderColor: selected ? theme.accent : `${theme.accent}1f`,
              boxShadow: selected ? `0 22px 45px -32px ${theme.accent}` : "none",
            }}
          >
            <div className="w-24 shrink-0 sm:w-40">
              {place.image_url ? (
                <Image src={place.image_url} alt="" fittingType="fill" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full" style={{ backgroundColor: `${theme.accent}12` }} />
              )}
            </div>
            <div className="min-w-0 flex-1 p-3.5 sm:p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-xl leading-tight" style={{ color: theme.accent }}>
                  {place.name}
                </h3>
                <span
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors"
                  style={{
                    borderColor: selected ? theme.accent : `${theme.accent}33`,
                    backgroundColor: selected ? theme.accent : "transparent",
                  }}
                >
                  {selected ? <Check className="h-3 w-3" style={{ color: theme.background }} /> : null}
                </span>
              </div>
              {place.address ? (
                <p
                  className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-widest-sm"
                  style={{ color: `${theme.text}66` }}
                >
                  <MapPin className="h-2.5 w-2.5" /> {place.address}
                </p>
              ) : null}
              {place.description ? (
                <p className="mt-2 text-[12.5px] leading-relaxed" style={{ color: `${theme.text}99` }}>
                  {place.description}
                </p>
              ) : null}
            </div>
          </button>
        );
      })}

      <div
        className="rounded-3xl border p-5 transition-colors"
        style={{
          backgroundColor: theme.surface,
          borderColor: customPlace.trim() ? theme.accent : `${theme.accent}1f`,
        }}
      >
        <p className="text-[10px] uppercase tracking-widest-sm" style={{ color: `${theme.text}66` }}>
          или предложи своё место
        </p>
        <textarea
          rows={2}
          value={customPlace}
          onChange={(event) => {
            onCustomChange(event.target.value);
            if (event.target.value.trim()) onChange("");
          }}
          placeholder="Например, набережная у старого моста"
          className="mt-2 w-full resize-none bg-transparent text-base leading-relaxed outline-none placeholder:opacity-40 sm:text-[13.5px]"
          style={{ color: theme.text }}
        />
      </div>
    </div>
  );
}