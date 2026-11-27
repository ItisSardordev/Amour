import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Eye, Globe, Inbox, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { ContentSection } from "@/components/admin/ContentSection";
import { StepsSection } from "@/components/admin/StepsSection";
import { PlacesSection } from "@/components/admin/PlacesSection";
import { ScheduleSection } from "@/components/admin/ScheduleSection";
import { QuestionsSection } from "@/components/admin/QuestionsSection";
import { ThemeSection } from "@/components/admin/ThemeSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { saveInvitation } from "@/lib/server-fns";
import { friendlyError, invitationPayload, normalizeInvitation } from "@/lib/invitationDefaults";

const TABS = [
  { value: "content", label: "Письмо" },
  { value: "steps", label: "Шаги" },
  { value: "places", label: "Места" },
  { value: "schedule", label: "Расписание" },
  { value: "questions", label: "Вопросы" },
  { value: "theme", label: "Тема" },
];

export function InvitationEditor({ invitation }) {
  const router = useRouter();
  const save = useServerFn(saveInvitation);
  const initial = normalizeInvitation(invitation);
  const [draft, setDraft] = useState(initial);
  const [snapshot, setSnapshot] = useState(() => JSON.stringify(initial));
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: (payload) => save({ data: payload }),
    onSuccess: (saved) => {
      const normalized = normalizeInvitation(saved);
      setDraft(normalized);
      setSnapshot(JSON.stringify(normalized));
      setError("");
      router.invalidate();
    },
    onError: (err) => setError(friendlyError(err, "Не удалось сохранить")),
  });

  const dirty = JSON.stringify(draft) !== snapshot;
  const saving = mutation.isPending;
  const setField = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  function persist(next, message) {
    mutation.mutate(invitationPayload(next), { onSuccess: () => toast.success(message) });
  }

  function togglePublish() {
    const next = { ...draft, published: !draft.published };
    setDraft(next);
    persist(next, next.published ? "Приглашение опубликовано" : "Приглашение снято с публикации");
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest-sm text-foreground/45 transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3 w-3" /> Все приглашения
          </Link>
          <h1 className="mt-3 font-display text-3xl leading-tight text-primary sm:text-4xl">{draft.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 uppercase tracking-widest-sm ${
                draft.published ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              }`}
            >
              <Globe className="h-3 w-3" /> {draft.published ? "опубликовано" : "черновик"}
            </span>
            {dirty ? (
              <span className="rounded-full bg-accent px-2.5 py-1 uppercase tracking-widest-sm text-accent-foreground">
                есть изменения
              </span>
            ) : null}
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Link
            to="/i/$slug"
            params={{ slug: invitation.slug }}
            search={{ preview: "1" }}
            target="_blank"
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/20 px-3.5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45 sm:py-2"
          >
            <Eye className="h-3.5 w-3.5" /> Предпросмотр
          </Link>
          <Link
            to="/admin/invitations/$id/responses"
            params={{ id: invitation.id }}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/20 px-3.5 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary/70 transition-colors hover:border-primary/45 sm:py-2"
          >
            <Inbox className="h-3.5 w-3.5" /> Ответы
          </Link>
          <button
            type="button"
            onClick={() => persist(draft, "Изменения сохранены")}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 sm:py-2"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Сохранить
          </button>
          <button
            type="button"
            onClick={togglePublish}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/25 px-4 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary transition-colors hover:bg-primary/5 disabled:opacity-50 sm:py-2"
          >
            {draft.published ? "Снять с публикации" : "Опубликовать"}
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-[12px] text-destructive">{error}</p>
      ) : null}

      <Tabs defaultValue="content" className="mt-7">
        <TabsList className="no-scrollbar h-auto w-full flex-nowrap justify-start gap-1 overflow-x-auto rounded-full bg-secondary/60 p-1">
          {TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-[11px] uppercase tracking-widest-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none sm:py-1.5"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="content" className="mt-5">
          <ContentSection draft={draft} setField={setField} />
        </TabsContent>
        <TabsContent value="steps" className="mt-5">
          <StepsSection draft={draft} onChange={(steps) => setField("steps", steps)} />
        </TabsContent>
        <TabsContent value="places" className="mt-5">
          <PlacesSection draft={draft} onChange={(places) => setField("places", places)} />
        </TabsContent>
        <TabsContent value="schedule" className="mt-5">
          <ScheduleSection
            draft={draft}
            onDatesChange={(dates) => setField("available_dates", dates)}
            onTimesChange={(slots) => setField("time_slots", slots)}
          />
        </TabsContent>
        <TabsContent value="questions" className="mt-5">
          <QuestionsSection draft={draft} onChange={(questions) => setField("questions", questions)} />
        </TabsContent>
        <TabsContent value="theme" className="mt-5">
          <ThemeSection draft={draft} onChange={(theme) => setField("theme", theme)} />
        </TabsContent>
      </Tabs>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-secondary/50 px-5 py-4">
        <p className="text-[12px] text-foreground/55">
          {dirty ? "Есть несохранённые правки." : "Все изменения сохранены."}
        </p>
        <button
          type="button"
          onClick={() => persist(draft, "Изменения сохранены")}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-[11px] uppercase tracking-widest-sm text-primary-foreground disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Сохранить
        </button>
      </div>
    </div>
  );
}

/* end of editor */