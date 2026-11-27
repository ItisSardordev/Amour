import { shortDateRu } from "@/lib/invitationDefaults";

export function DateStep({ theme, dates, value, onChange }) {
  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {dates.map((iso) => {
          const parts = shortDateRu(iso);
          const selected = value === iso;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onChange(iso)}
              className="rounded-2xl border px-2 py-4 text-center transition-all duration-300 hover:-translate-y-0.5"
              style={
                selected
                  ? {
                      backgroundColor: theme.accent,
                      borderColor: theme.accent,
                      color: theme.background,
                      boxShadow: `0 16px 32px -22px ${theme.accent}`,
                    }
                  : {
                      backgroundColor: theme.surface,
                      borderColor: `${theme.accent}22`,
                      color: theme.text,
                    }
              }
            >
              <span className="block text-[9px] uppercase tracking-widest-sm opacity-60">{parts.weekday}</span>
              <span className="mt-1 block font-display text-[26px] leading-none">{parts.day}</span>
              <span className="mt-1 block text-[9px] uppercase tracking-widest-sm opacity-60">{parts.month}</span>
            </button>
          );
        })}
      </div>
      {!dates.length ? (
        <p className="text-[13px]" style={{ color: `${theme.text}80` }}>
          Свободных дней пока нет.
        </p>
      ) : null}
    </div>
  );
}