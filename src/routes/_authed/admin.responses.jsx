import { createFileRoute } from "@tanstack/react-router";
import { Inbox } from "lucide-react";
import { ResponseCard } from "@/components/admin/ResponseCard";
import { listAllResponses } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/admin/responses")({
  loader: () => listAllResponses(),
  component: AllResponsesPage,
  head: () => ({ meta: [{ title: "Все ответы · панель владельца" }] }),
});

function AllResponsesPage() {
  const responses = Route.useLoaderData();
  const delivered = responses.filter((item) => item.telegram_status === "sent").length;

  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-[10px] uppercase tracking-widest-sm text-foreground/40">журнал</p>
      <h1 className="mt-2 font-display text-[2.1rem] leading-none text-primary sm:text-4xl">Все ответы</h1>
      <p className="mt-2 text-[13px] text-foreground/55">
        {responses.length
          ? `${responses.length} всего · ${delivered} доставлено в Telegram`
          : "Здесь появятся ответы со всех приглашений"}
      </p>

      {responses.length ? (
        <div className="mt-7 space-y-3">
          {responses.map((response) => (
            <ResponseCard key={response.id} response={response} showInvitation />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-primary/20 bg-card/50 px-6 py-16 text-center">
          <Inbox className="mx-auto h-6 w-6 text-primary/35" />
          <h2 className="mt-4 font-display text-2xl text-primary">Пока ни одного ответа</h2>
          <p className="mx-auto mt-2 max-w-sm text-[13px] text-foreground/55">
            Отправьте кому-то ссылку на приглашение — ответ появится здесь и придёт в Telegram.
          </p>
        </div>
      )}
    </div>
  );
}