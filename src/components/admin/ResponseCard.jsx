import { CalendarDays, Clock, MapPin, MessageSquare } from "lucide-react";

const STATUS = {
  sent: { label: "в Telegram", className: "bg-emerald-500/10 text-emerald-700" },
  failed: { label: "ошибка Telegram", className: "bg-destructive/10 text-destructive" },
  not_configured: { label: "Telegram не настроен", className: "bg-muted text-muted-foreground" },
  pending: { label: "отправляется", className: "bg-amber-500/10 text-amber-700" },
};

export function ResponseCard({ response, showInvitation = false }) {
  const status = STATUS[response.telegram_status] || STATUS.pending;
  const when = response.submitted_at || response.created_date;

  return (
    <article className="rounded-2xl border border-primary/10 bg-card/70 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {showInvitation && response.invitation_title ? (
            <p className="mb-1 font-display text-[15px] leading-tight text-primary/70">
              {response.invitation_title}
            </p>
          ) : null}
          <p className="text-[10px] uppercase tracking-widest-sm text-foreground/40">
            {when
              ? new Date(when).toLocaleString("ru-RU", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })
              : "без даты"}{" "}
            UTC
          </p>
          <h3 className="mt-1.5 font-display text-xl text-primary">
            {response.consent ? "Согласие получено" : "Попросил(а) подумать"}
            {response.guest_name ? <span className="text-primary/50"> · {response.guest_name}</span> : null}
          </h3>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-widest-sm ${status.className}`}>
          {status.label}
        </span>
      </div>

      <div className="mt-4 grid gap-2 text-[13px] text-foreground/70 sm:grid-cols-3">
        {response.chosen_date_label ? (
          <span className="inline-flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5 text-primary/40" /> {response.chosen_date_label}
          </span>
        ) : null}
        {response.chosen_time ? (
          <span className="inline-flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-primary/40" /> {response.chosen_time}
          </span>
        ) : null}
        {response.chosen_place || response.custom_place ? (
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-primary/40" />
            {response.chosen_place || response.custom_place}
          </span>
        ) : null}
      </div>

      {response.answers?.length ? (
        <div className="mt-4 space-y-2 border-t border-primary/10 pt-3">
          {response.answers.map((answer, index) => (
            <div key={`${answer.question_id}-${index}`} className="text-[12.5px]">
              <span className="inline-flex items-start gap-1.5 text-foreground/45">
                <MessageSquare className="mt-0.5 h-3 w-3 shrink-0" /> {answer.question_text}
              </span>
              <p className="pl-4 text-foreground/80">{answer.answer || "—"}</p>
            </div>
          ))}
        </div>
      ) : null}

      {response.telegram_error ? (
        <p className="mt-3 rounded-lg bg-destructive/5 px-3 py-2 text-[11px] text-destructive">
          {response.telegram_error}
        </p>
      ) : null}
    </article>
  );
}

/* end */