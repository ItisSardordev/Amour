export function TimeStep({ theme, slots, value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {slots.map((slot) => {
        const selected = value === slot;
        return (
          <button
            key={slot}
            type="button"
            onClick={() => onChange(slot)}
            className="rounded-2xl border py-4 font-display text-xl transition-all duration-300 hover:-translate-y-0.5"
            style={
              selected
                ? {
                    backgroundColor: theme.accent,
                    borderColor: theme.accent,
                    color: theme.background,
                    boxShadow: `0 16px 32px -22px ${theme.accent}`,
                  }
                : { backgroundColor: theme.surface, borderColor: `${theme.accent}22`, color: theme.text }
            }
          >
            {slot}
          </button>
        );
      })}
    </div>
  );
}