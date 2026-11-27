export function InkButton({ theme, variant = "solid", className = "", children, ...props }) {
  const solid = variant === "solid";
  return (
    <button
      type="button"
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[13.5px] tracking-wide transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-35 ${
        solid ? "border border-transparent hover:-translate-y-0.5" : "border bg-transparent hover:opacity-75"
      } ${className}`}
      style={
        solid
          ? {
              backgroundColor: theme.accent,
              color: theme.background,
              boxShadow: `0 18px 40px -24px ${theme.accent}`,
            }
          : { borderColor: `${theme.accent}40`, color: theme.accent }
      }
      {...props}
    >
      {children}
    </button>
  );
}

export function GhostButton(props) {
  return <InkButton variant="ghost" {...props} />;
}

export function SurfaceCard({ theme, className = "", children, ...props }) {
  return (
    <div
      className={`rounded-3xl border ${className}`}
      style={{ backgroundColor: theme.surface, borderColor: `${theme.accent}18` }}
      {...props}
    >
      {children}
    </div>
  );
}

export function SoftLabel({ theme, children, className = "" }) {
  return (
    <p
      className={`text-[10px] uppercase tracking-widest-sm ${className}`}
      style={{ color: `${theme.text}66` }}
    >
      {children}
    </p>
  );
}