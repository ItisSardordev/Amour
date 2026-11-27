import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Clock, Heart, MapPin, MessageSquare, Sparkles } from "lucide-react";
import { EnvelopeMark } from "@/components/landing/EnvelopeMark";
import { PetalField } from "@/components/landing/PetalField";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: "À deux — персональное приглашение на встречу" },
      {
        name: "description",
        content:
          "Интерактивное приглашение на встречу: письмо, согласие, календарь, место и ответы, которые сразу приходят вам в Telegram.",
      },
    ],
  }),
});

const STEPS = [
  { icon: Sparkles, title: "Письмо", text: "Конверт открывается с тихим движением, будто его только что принесли." },
  { icon: Heart, title: "Согласие", text: "Один тёплый вопрос вместо сухой формы с галочками." },
  { icon: CalendarDays, title: "День и время", text: "Только те даты и часы, которые вам действительно подходят." },
  { icon: MapPin, title: "Место", text: "Карточки с фотографиями, адресами и своим вариантом." },
  { icon: MessageSquare, title: "Детали", text: "Пара вопросов, свободный комментарий и экран проверки." },
];

const FEATURES = [
  {
    title: "Живая ссылка",
    text: "Публикуйте изменения без смены адреса: правки видны сразу, ссылка остаётся прежней.",
  },
  {
    title: "Полный контроль",
    text: "Заголовки, подписи, тексты шагов, кнопки, места, даты и порядок экранов меняются в редакторе.",
  },
  {
    title: "Ответы в Telegram",
    text: "Каждый ответ сохраняется в базе и сразу уходит в ваш чат. Статус доставки виден в панели.",
  },
];

function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <PetalField />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(1000px 520px at 78% -8%, hsl(var(--accent) / 0.55), transparent 70%), radial-gradient(760px 420px at 4% 8%, hsl(var(--secondary) / 0.7), transparent 72%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-16 sm:px-6 sm:pb-20 lg:px-10">
        <header className="flex items-center justify-between gap-3 py-5 sm:py-7">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-2xl font-medium tracking-tight text-primary">À deux</span>
            <span className="hidden text-[11px] uppercase tracking-widest-sm text-muted-foreground sm:inline">
              приглашения на встречу
            </span>
          </div>
          <Link
            to="/login"
            className="whitespace-nowrap rounded-full border border-primary/25 px-4 py-2.5 text-[11px] uppercase tracking-widest-sm text-primary transition-colors hover:border-primary/60 hover:bg-primary/5 sm:px-5 sm:py-2 sm:text-xs"
          >
            <span className="sm:hidden">Вход</span>
            <span className="hidden sm:inline">Войти</span>
          </Link>
        </header>

        <section className="grid items-center gap-10 pt-4 pb-14 sm:pt-10 sm:pb-20 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/70 px-4 py-1.5 text-[11px] uppercase tracking-widest-sm text-primary/80">
              <Heart className="h-3 w-3" /> личное, а не корпоративное
            </span>
            <h1 className="mt-6 font-display text-[2.3rem] font-light leading-[1.05] tracking-tight text-primary sm:mt-7 sm:text-6xl lg:text-[4.2rem]">
              Приглашение,
              <br />
              которое хочется
              <br />
              <span className="italic">перечитать</span>
            </h1>
            <p className="mt-5 max-w-md text-[14.5px] leading-relaxed text-foreground/70 sm:mt-7 sm:text-[15px]">
              Не форма и не рассылка. Конверт, тёплые слова, календарь и выбор места — собранные в одну тихую
              историю на несколько минут.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/i/$slug"
                params={{ slug: "demo" }}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-medium text-primary-foreground shadow-[0_18px_40px_-18px_hsl(var(--primary)/0.9)] transition-all hover:-translate-y-0.5 hover:bg-primary/92"
              >
                Открыть демо-приглашение
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full border border-primary/20 px-7 py-3.5 text-sm text-primary transition-colors hover:border-primary/50 hover:bg-card"
              >
                Создать своё
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[12px] text-muted-foreground sm:mt-10 sm:gap-x-7 sm:gap-y-3">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-3.5 w-3.5" /> 5 шагов, 2 минуты
              </span>
              <span className="inline-flex items-center gap-2">
                <Heart className="h-3.5 w-3.5" /> ответ приходит в Telegram
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="animate-float [--tilt:-3deg]">
              <div className="relative rounded-[28px] border border-primary/10 bg-card/90 p-6 shadow-[0_40px_90px_-45px_hsl(var(--primary)/0.65)] backdrop-blur-sm sm:p-8">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-widest-sm text-primary/50">
                  <span>письмо № 01</span>
                  <span>для одной</span>
                </div>
                <EnvelopeMark className="mt-4 w-full" />
                <p className="mt-2 text-center font-display text-2xl font-light leading-snug text-primary">
                  «Можно я украду
                  <br />
                  у тебя один вечер?»
                </p>
                <div className="mt-6 flex items-center justify-center gap-2">
                  <span className="rounded-full bg-primary px-4 py-1.5 text-[11px] text-primary-foreground">Да</span>
                  <span className="rounded-full border border-primary/25 px-4 py-1.5 text-[11px] text-primary/70">
                    Обдумать
                  </span>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-4 hidden rounded-2xl border border-primary/10 bg-background/90 px-4 py-3 text-[11px] text-primary/70 shadow-lg backdrop-blur sm:block">
              суббота · 19:30 · «Тихий сад»
            </div>
          </div>
        </section>

        <section className="border-t border-primary/10 pt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-display text-3xl font-light text-primary sm:text-4xl">Как разворачивается письмо</h2>
            <span className="text-[11px] uppercase tracking-widest-sm text-muted-foreground">пять экранов</span>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-5">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className={`group rounded-2xl border border-primary/10 bg-card/60 p-4 transition-all hover:-translate-y-1 hover:border-primary/25 hover:bg-card hover:shadow-[0_24px_50px_-35px_hsl(var(--primary)/0.8)] sm:p-5 ${
                  index === STEPS.length - 1 ? "col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <step.icon className="h-4 w-4 text-primary/70" />
                  <span className="font-display text-lg text-primary/25">0{index + 1}</span>
                </div>
                <h3 className="mt-4 text-sm font-medium text-primary sm:mt-5">{step.title}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/60">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 grid gap-3 sm:mt-20 sm:gap-4 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="rounded-3xl bg-secondary/50 p-6">
              <h3 className="font-display text-2xl font-light text-primary">{feature.title}</h3>
              <p className="mt-3 text-[13px] leading-relaxed text-foreground/65">{feature.text}</p>
            </div>
          ))}
        </section>

        <section className="mt-14 overflow-hidden rounded-[28px] bg-primary px-6 py-12 text-center sm:mt-20 sm:rounded-[32px] sm:px-16 sm:py-14">
          <p className="text-[11px] uppercase tracking-widest-sm text-primary-foreground/50">начните с демо</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-[1.9rem] font-light leading-tight text-primary-foreground sm:mt-5 sm:text-5xl">
            Один вечер, одно письмо,
            <span className="italic"> одна ссылка</span>
          </h2>
          <Link
            to="/i/$slug"
            params={{ slug: "demo" }}
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-background px-8 py-3.5 text-sm font-medium text-primary transition-transform hover:-translate-y-0.5 sm:mt-9"
          >
            Посмотреть приглашение
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-primary/10 pt-7 text-[11px] uppercase tracking-widest-sm text-muted-foreground sm:mt-14 sm:flex-row">
          <span>À deux · приглашения на встречу</span>
          <Link to="/register" className="transition-colors hover:text-primary">
            панель владельца
          </Link>
        </footer>
      </div>
    </div>
  );
}