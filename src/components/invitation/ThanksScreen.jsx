import { Heart } from "lucide-react";
import { SoftLabel } from "@/components/invitation/parts";

export function ThanksScreen({ theme, invitation, summary }) {
  const rows = [
    summary.date ? { label: "день", value: summary.date } : null,
    summary.time ? { label: "время", value: summary.time } : null,
    summary.place ? { label: "место", value: summary.place } : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto flex min-h-[100svh] w-full max-w-xl flex-col items-center justify-center px-5 py-14 text-center sm:px-6 sm:py-16">
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.surface, border: `1px solid ${theme.accent}22` }}
      >
        <Heart className="h-6 w-6" style={{ color: theme.accent }} />
      </span>

      <SoftLabel theme={theme} className="mt-8">
        {invitation.subtitle || "приглашение"}
      </SoftLabel>

      <h1 className="mt-4 font-display text-[1.9rem] font-light leading-tight sm:text-[2.9rem]" style={{ color: theme.accent }}>
        {invitation.thanks_title || "Ответ получен"}
      </h1>

      {invitation.thanks_text ? (
        <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed" style={{ color: `${theme.text}a6` }}>
          {invitation.thanks_text}
        </p>
      ) : null}

      {rows.length ? (
        <div
          className="mt-9 w-full overflow-hidden rounded-3xl border"
          style={{ backgroundColor: theme.surface, borderColor: `${theme.accent}1f` }}
        >
          {rows.map((row, index) => (
            <div
              key={row.label}
              className="flex items-center justify-between px-5 py-3.5"
              style={{ borderTop: index === 0 ? "none" : `1px solid ${theme.accent}12` }}
            >
              <span className="text-[10px] uppercase tracking-widest-sm" style={{ color: `${theme.text}59` }}>
                {row.label}
              </span>
              <span className="text-[13px]" style={{ color: theme.text }}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {invitation.sender_name ? (
        <p className="mt-10 font-display text-lg" style={{ color: `${theme.accent}cc` }}>
          {invitation.sender_name}
        </p>
      ) : null}
    </div>
  );
}