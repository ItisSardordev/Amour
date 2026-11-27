import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SectionCard({ title, description, action, children }) {
  return (
    <section className="rounded-2xl border border-primary/10 bg-card/70 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl leading-tight text-primary">{title}</h2>
          {description ? <p className="mt-1 text-[12px] text-foreground/50">{description}</p> : null}
        </div>
        {action}
      </div>
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[10px] uppercase tracking-widest-sm text-foreground/45">{label}</Label>
      {children}
      {hint ? <p className="text-[11px] text-foreground/40">{hint}</p> : null}
    </div>
  );
}

export function TextInput(props) {
  return <Input className="h-10 bg-background/70" {...props} />;
}

export function GhostButton({ children, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/20 px-3.5 py-1.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45 hover:text-primary disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function ToggleRow({ label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-secondary/40 px-4 py-3">
      <span>
        <span className="block text-[13px] text-foreground/80">{label}</span>
        {hint ? <span className="mt-0.5 block text-[11px] text-foreground/45">{hint}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-primary" : "bg-primary/20"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`}
        />
      </button>
    </div>
  );
}