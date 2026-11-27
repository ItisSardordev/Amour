export function ReviewStep({ theme, rows, onEdit }) {
  return (
    <div
      className="overflow-hidden rounded-3xl border"
      style={{ backgroundColor: theme.surface, borderColor: `${theme.accent}1f` }}
    >
      {rows.length ? (
        rows.map((row, index) => (
          <div
            key={`${row.key}-${index}`}
            className="flex items-start justify-between gap-4 px-5 py-4"
            style={{ borderTop: index === 0 ? "none" : `1px solid ${theme.accent}12` }}
          >
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-widest-sm" style={{ color: `${theme.text}59` }}>
                {row.label}
              </p>
              <p className="mt-1 text-[13.5px] leading-snug" style={{ color: theme.text }}>
                {row.value}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEdit(row.key)}
              className="-mr-2 -my-2 shrink-0 px-2 py-2 text-[10px] uppercase tracking-widest-sm underline decoration-1 underline-offset-4 transition-opacity hover:opacity-60"
              style={{ color: `${theme.accent}99` }}
            >
              изменить
            </button>
          </div>
        ))
      ) : (
        <p className="px-5 py-8 text-center text-[13px]" style={{ color: `${theme.text}80` }}>
          Ответы пока не выбраны.
        </p>
      )}
    </div>
  );
}