import { createFileRoute, Link } from "@tanstack/react-router";
import { InvitationFlow } from "@/components/invitation/InvitationFlow";
import { getInvitationBySlug } from "@/lib/server-fns";

export const Route = createFileRoute("/i/$slug")({
  validateSearch: (search) => ({ preview: search.preview }),
  loaderDeps: ({ search }) => ({ preview: Boolean(search.preview) }),
  loader: ({ params, deps }) =>
    getInvitationBySlug({ data: { slug: params.slug, preview: deps.preview } }),
  component: InvitationPage,
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData?.title ? `${loaderData.title} · приглашение` : "Приглашение" },
      {
        name: "description",
        content: loaderData?.intro_text?.slice(0, 150) || "Персональное приглашение на встречу.",
      },
    ],
  }),
});

function InvitationPage() {
  const invitation = Route.useLoaderData();
  const search = Route.useSearch();

  if (!invitation) {
    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center bg-background px-5 text-center">
        <p className="text-[10px] uppercase tracking-widest-sm text-foreground/40">приглашение</p>
        <h1 className="mt-4 font-display text-3xl font-light text-primary sm:text-4xl">
          Эта страница пока пуста
        </h1>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-foreground/55">
          Приглашение ещё не опубликовано или ссылка изменилась. Уточните адрес у отправителя.
        </p>
        <Link
          to="/"
          className="mt-7 rounded-full border border-primary/25 px-5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary transition-colors hover:bg-primary/5"
        >
          На главную
        </Link>
      </div>
    );
  }

  return (
    <>
      <InvitationFlow invitation={invitation} />
      {search.preview && !invitation.published ? (
        <div className="pointer-events-none fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-primary/90 px-4 py-1.5 text-[10px] uppercase tracking-widest-sm text-primary-foreground shadow-lg">
          предпросмотр · черновик
        </div>
      ) : null}
    </>
  );
}