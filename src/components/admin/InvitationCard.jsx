import { Link } from "@tanstack/react-router";
import { Copy, Eye, Globe, Inbox, Pencil } from "lucide-react";
import { toast } from "sonner";

export function InvitationCard({ invitation, onDelete }) {
  const link = `${typeof window === "undefined" ? "" : window.location.origin}/i/${invitation.slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Ссылка скопирована");
    } catch {
      toast.error("Не удалось скопировать ссылку");
    }
  }

  return (
    <div className="rounded-2xl border border-primary/10 bg-card/70 p-5 transition-shadow hover:shadow-[0_24px_50px_-40px_hsl(var(--primary)/0.9)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-widest-sm ${
                invitation.published ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              }`}
            >
              <Globe className="h-2.5 w-2.5" /> {invitation.published ? "опубликовано" : "черновик"}
            </span>
            {invitation.is_demo ? (
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-[10px] uppercase tracking-widest-sm text-accent-foreground">
                демо
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 truncate font-display text-xl text-primary">{invitation.title}</h3>
          <p className="mt-1 truncate font-mono text-[11px] text-foreground/40">/i/{invitation.slug}</p>
        </div>
        <div className="shrink-0 text-right">
          <span className="font-display text-2xl text-primary">{invitation.response_count ?? 0}</span>
          <span className="block text-[10px] uppercase tracking-widest-sm text-foreground/40">ответов</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <Link
          to="/admin/invitations/$id"
          params={{ id: invitation.id }}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary-foreground sm:py-1.5"
        >
          <Pencil className="h-3 w-3" /> Редактировать
        </Link>
        <Link
          to="/admin/invitations/$id/responses"
          params={{ id: invitation.id }}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/20 px-3.5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45 sm:py-1.5"
        >
          <Inbox className="h-3 w-3" /> Ответы
        </Link>
        <Link
          to="/i/$slug"
          params={{ slug: invitation.slug }}
          target="_blank"
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/20 px-3.5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45 sm:py-1.5"
        >
          <Eye className="h-3 w-3" /> Открыть
        </Link>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/20 px-3.5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45 sm:py-1.5"
        >
          <Copy className="h-3 w-3" /> Ссылка
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="col-span-2 py-2 text-center text-[11px] uppercase tracking-widest-sm text-foreground/35 transition-colors hover:text-destructive sm:col-auto sm:ml-auto sm:py-0"
        >
          Удалить
        </button>
      </div>
    </div>
  );
}