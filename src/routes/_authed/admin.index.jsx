import { useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { InvitationCard } from "@/components/admin/InvitationCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteInvitation, listInvitations, saveInvitation } from "@/lib/server-fns";
import { emptyInvitation, invitationPayload } from "@/lib/invitationDefaults";

export const Route = createFileRoute("/_authed/admin/")({
  loader: () => listInvitations(),
  component: AdminListPage,
  head: () => ({ meta: [{ title: "Приглашения · панель владельца" }] }),
});

function AdminListPage() {
  const invitations = Route.useLoaderData();
  const router = useRouter();
  const navigate = useNavigate();
  const create = useServerFn(saveInvitation);
  const remove = useServerFn(deleteInvitation);
  const [creating, setCreating] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function createInvitation() {
    setCreating(true);
    try {
      const suffix = Math.random().toString(36).slice(2, 6);
      const created = await create({
        data: invitationPayload({
          ...emptyInvitation(),
          title: "Новое приглашение",
          slug: `vstrecha-${suffix}`,
        }),
      });
      await router.invalidate();
      navigate({ to: "/admin/invitations/$id", params: { id: created.id } });
    } catch (error) {
      toast.error(error?.message || "Не удалось создать приглашение");
    } finally {
      setCreating(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await remove({ data: { id: pendingDelete.id } });
      setPendingDelete(null);
      await router.invalidate();
      toast.success("Приглашение удалено");
    } catch (error) {
      toast.error(error?.message || "Не удалось удалить");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-widest-sm text-foreground/40">панель владельца</p>
          <h1 className="mt-2 font-display text-[2.1rem] leading-none text-primary sm:text-4xl">Приглашения</h1>
          <p className="mt-2 max-w-md text-[13px] text-foreground/55">
            Одна ссылка на приглашение. Правки видны сразу, адрес остаётся прежним.
          </p>
        </div>
        <button
          type="button"
          onClick={createInvitation}
          disabled={creating}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-[11px] uppercase tracking-widest-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto sm:py-2.5"
        >
          {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          Новое приглашение
        </button>
      </div>

      {invitations.length ? (
        <div className="mt-8 grid gap-3">
          {invitations.map((invitation) => (
            <InvitationCard
              key={invitation.id}
              invitation={invitation}
              onDelete={() => setPendingDelete(invitation)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-primary/20 bg-card/50 px-6 py-16 text-center">
          <h2 className="font-display text-2xl text-primary">Пока ни одного приглашения</h2>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-foreground/55">
            Создайте первое письмо: конверт, тёплые слова, календарь и место встречи.
          </p>
          <button
            type="button"
            onClick={createInvitation}
            disabled={creating}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary-foreground disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" /> Создать приглашение
          </button>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-secondary/50 px-5 py-4">
        <p className="text-[12px] text-foreground/60">
          Ответы приходят в Telegram. Если канал ещё не подключён, они всё равно сохраняются в базе.
        </p>
        <Link
          to="/admin/settings"
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 px-4 py-2 text-[11px] uppercase tracking-widest-sm text-primary transition-colors hover:bg-primary/5"
        >
          <Send className="h-3.5 w-3.5" /> Настроить Telegram
        </Link>
      </div>

      <AlertDialog open={Boolean(pendingDelete)} onOpenChange={(open) => (open ? null : setPendingDelete(null))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить приглашение?</AlertDialogTitle>
            <AlertDialogDescription>
              Публичная ссылка перестанет работать. Сохранённые ответы останутся в базе.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Удаляем…" : "Удалить"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}