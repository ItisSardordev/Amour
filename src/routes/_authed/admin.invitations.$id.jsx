import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { InvitationEditor } from "@/components/admin/InvitationEditor";
import { getInvitationAdmin } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/admin/invitations/$id")({
  loader: ({ params }) => getInvitationAdmin({ data: { id: params.id } }),
  component: EditorPage,
  head: () => ({ meta: [{ title: "Редактор приглашения" }] }),
});

function EditorPage() {
  const invitation = Route.useLoaderData();
  const { id } = Route.useParams();

  if (!invitation) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-primary/10 bg-card p-10 text-center">
        <h1 className="font-display text-2xl text-primary">Приглашение не найдено</h1>
        <p className="mt-2 text-[13px] text-foreground/55">Возможно, оно было удалено.</p>
        <Link
          to="/admin"
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> К списку
        </Link>
      </div>
    );
  }

  return <InvitationEditor key={id} invitation={invitation} />;
}