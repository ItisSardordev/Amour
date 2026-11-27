import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Inbox } from "lucide-react";
import { ResponseCard } from "@/components/admin/ResponseCard";
import { getInvitationAdmin, listResponses } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/admin/invitations/$id/responses")({
  loader: async ({ params }) => {
    const [invitation, responses] = await Promise.all([
      getInvitationAdmin({ data: { id: params.id } }),
      listResponses({ data: { invitationId: params.id } }),
    ]);
    return { invitation, responses };
  },
  component: ResponsesPage,
  head: () => ({ meta: [{ title: "Ответы · панель владельца" }] }),
});

function ResponsesPage() {
  const { invitation, responses } = Route.useLoaderData();
  const { id } = Route.useParams();

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/admin/invitations/$id"
        params={{ id }}
        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest-sm text-foreground/45 transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-3 w-3" /> К редактору
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl leading-tight text-primary sm:text-4xl">
            {invitation ? invitation.title : "Ответы"}
          </h1>
          <p className="mt-1 text-[12px] text-foreground/50">
            {responses.length ? `Всего ответов: ${responses.length}` : "Ответов пока нет"}
          </p>
        </div>
        <Link
          to="/admin/settings"
          className="rounded-full border border-primary/20 px-4 py-2 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45"
        >
          Настройки Telegram
        </Link>
      </div>

      {responses.length ? (
        <div className="mt-7 space-y-3">
          {responses.map((response) => (
            <ResponseCard key={response.id} response={response} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-primary/20 bg-card/50 px-6 py-16 text-center">
          <Inbox className="mx-auto h-6 w-6 text-primary/35" />
          <h2 className="mt-4 font-display text-2xl text-primary">Пока тихо</h2>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-foreground/55">
            Как только приглашённый отправит ответ, он появится здесь и придёт в Telegram.
          </p>
        </div>
      )}
    </div>
  );
}