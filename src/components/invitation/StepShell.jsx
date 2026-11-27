export function StepShell({ theme, title, text, current, total, children }) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-[calc(3rem_+_env(safe-area-inset-bottom))] pt-8 sm:px-8 sm:pb-16 sm:pt-14">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: total }).map((_, index) => (
          <span
            key={index}
            className="h-[3px] flex-1 rounded-full transition-colors duration-500"
            style={{ backgroundColor: index < current ? theme.accent : `${theme.accent}1f` }}
          />
        ))}
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-widest-sm" style={{ color: `${theme.text}55` }}>
        шаг {current} из {total}
      </p>

      <h1
        className="mt-6 font-display text-[1.7rem] font-light leading-[1.12] sm:mt-7 sm:text-[2.6rem]"
        style={{ color: theme.accent }}
      >
        {title}
      </h1>
      {text ? (
        <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed" style={{ color: `${theme.text}a6` }}>
          {text}
        </p>
      ) : null}

      <div className="mt-8">{children}</div>
    </div>
  );
}