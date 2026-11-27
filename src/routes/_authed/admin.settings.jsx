import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, Send, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Field, SectionCard, TextInput } from "@/components/admin/AdminBits";
import {
  detectTelegramChats,
  getTelegramSettings,
  saveTelegramSettings,
  testTelegramConnection,
} from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/admin/settings")({
  loader: () => getTelegramSettings(),
  component: TelegramSettingsPage,
  head: () => ({ meta: [{ title: "Telegram · панель владельца" }] }),
});

const STEPS = [
  "Откройте @BotFather в Telegram и отправьте команду /newbot.",
  "Придумайте имя бота и получите токен вида 1234567890:AAH…",
  "Напишите своему боту любое сообщение — иначе он не сможет писать вам первым.",
  "Нажмите «Найти Chat ID» и выберите чат из списка или вставьте числовой ID вручную.",
];

function TelegramSettingsPage() {
  const settings = Route.useLoaderData();
  const router = useRouter();
  const save = useServerFn(saveTelegramSettings);
  const test = useServerFn(testTelegramConnection);
  const detect = useServerFn(detectTelegramChats);

  const [botToken, setBotToken] = useState("");
  const [chatId, setChatId] = useState(settings.chatId || "");
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [result, setResult] = useState(null);
  const [chats, setChats] = useState([]);

  async function handleSave() {
    setSaving(true);
    try {
      await save({ data: { botToken, chatId } });
      setBotToken("");
      await router.invalidate();
      toast.success("Настройки Telegram сохранены");
      setResult({ ok: true, message: "Настройки сохранены" });
    } catch (error) {
      toast.error(error?.message || "Не удалось сохранить");
      setResult({ ok: false, message: error?.message || "Не удалось сохранить" });
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setResult(null);
    try {
      const response = await test({ data: { botToken, chatId } });
      setResult(response);
      if (response.ok) toast.success("Проверка прошла: сообщение отправлено");
      await router.invalidate();
    } catch (error) {
      setResult({ ok: false, message: error?.message || "Не удалось проверить подключение" });
    } finally {
      setTesting(false);
    }
  }

  async function handleDetect() {
    setDetecting(true);
    setResult(null);
    try {
      const response = await detect({ data: { botToken } });
      setChats(response.chats || []);
      setResult({ ok: response.ok, message: response.message });
    } catch (error) {
      setResult({ ok: false, message: error?.message || "Не удалось получить чаты" });
    } finally {
      setDetecting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[10px] uppercase tracking-widest-sm text-foreground/40">уведомления</p>
      <h1 className="mt-2 font-display text-[2.1rem] leading-none text-primary sm:text-4xl">Telegram</h1>
      <p className="mt-2 max-w-lg text-[13px] text-foreground/55">
        Каждый отправленный ответ сохраняется в базе и сразу приходит в выбранный чат. Токен хранится только
        на сервере и никогда не попадает в браузер.
      </p>

      <div className="mt-7 space-y-4">
        <SectionCard
          title="Подключение бота"
          description="Токен и Chat ID используются сервером для отправки сообщений."
          action={
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-widest-sm ${
                settings.connected ? "bg-emerald-500/10 text-emerald-700" : "bg-muted text-muted-foreground"
              }`}
            >
              {settings.connected ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              {settings.connected ? "подключено" : "не подключено"}
            </span>
          }
        >
          <Field
            label="Telegram Bot Token"
            hint={
              settings.hasToken
                ? `Сохранённый токен: ${settings.tokenMask}. Оставьте поле пустым, чтобы не менять.`
                : "Получите токен у @BotFather."
            }
          >
            <TextInput
              type="password"
              autoComplete="off"
              value={botToken}
              onChange={(e) => setBotToken(e.target.value)}
              placeholder={settings.hasToken ? "•••••••• (сохранён)" : "1234567890:AAH…"}
            />
          </Field>

          <Field label="Telegram Chat ID" hint="Личный чат, группа или канал, куда бот пришлёт ответ.">
            <TextInput value={chatId} onChange={(e) => setChatId(e.target.value)} placeholder="например, 123456789" />
          </Field>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-3 text-[11px] uppercase tracking-widest-sm text-primary-foreground disabled:opacity-50 sm:py-2"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              Сохранить
            </button>
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/25 px-4 py-3 text-[11px] uppercase tracking-widest-sm text-primary transition-colors hover:bg-primary/5 disabled:opacity-50 sm:py-2"
            >
              {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Проверить подключение
            </button>
            <button
              type="button"
              onClick={handleDetect}
              disabled={detecting}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-primary/20 px-4 py-3 text-[11px] uppercase tracking-widest-sm text-primary/60 transition-colors hover:border-primary/45 disabled:opacity-50 sm:py-2"
            >
              {detecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Найти Chat ID
            </button>
          </div>

          {result ? (
            <p
              className={`rounded-xl px-4 py-3 text-[12px] ${
                result.ok ? "bg-emerald-500/10 text-emerald-800" : "bg-destructive/10 text-destructive"
              }`}
            >
              {result.message}
            </p>
          ) : null}

          {chats.length ? (
            <div className="flex flex-wrap gap-2">
              {chats.map((chat) => (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => {
                    setChatId(chat.id);
                    toast.success(`Выбран чат: ${chat.title}`);
                  }}
                  className="rounded-xl border border-primary/15 bg-background/70 px-3 py-2 text-left text-[11px] text-primary/70 transition-colors hover:border-primary/40"
                >
                  <span className="block font-mono text-[10px] text-foreground/40">{chat.id}</span>
                  {chat.title}
                </button>
              ))}
            </div>
          ) : null}

          {settings.lastStatus === "error" && settings.lastError ? (
            <p className="rounded-xl bg-destructive/5 px-4 py-3 text-[11px] text-destructive">
              Последняя ошибка: {settings.lastError}
            </p>
          ) : null}
          {settings.lastCheckedAt ? (
            <p className="text-[11px] text-foreground/40">
              Последняя проверка:{" "}
              {new Date(settings.lastCheckedAt).toLocaleString("ru-RU", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })}{" "}
              UTC
            </p>
          ) : null}
        </SectionCard>

        <SectionCard title="Как подключить бота" description="Четыре шага, около двух минут.">
          <ol className="space-y-2.5">
            {STEPS.map((step, index) => (
              <li key={step} className="flex gap-3 text-[12.5px] leading-relaxed text-foreground/65">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] text-primary">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="rounded-xl bg-secondary/50 px-4 py-3 text-[11px] text-foreground/50">
            Если отправка не удалась, ответ всё равно сохраняется: в списке ответов он будет отмечен как «ошибка
            Telegram», и вы увидите причину.
          </p>
        </SectionCard>
      </div>
    </div>
  );
}