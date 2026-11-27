export const STEP_KEYS = ["consent", "date", "time", "place", "questions"];

export const STEP_LABELS = {
  consent: "Согласие",
  date: "День",
  time: "Время",
  place: "Место",
  questions: "Вопросы",
};

export const THEME_PRESETS = [
  {
    name: "Бордо и крем",
    theme: { accent: "#5A1226", background: "#FBF5EC", surface: "#FFFCF7", text: "#33101C" },
  },
  {
    name: "Пыльная роза",
    theme: { accent: "#8C3A4E", background: "#FBF0EE", surface: "#FFF9F7", text: "#3D1620" },
  },
  {
    name: "Ночной сад",
    theme: { accent: "#F0C9CE", background: "#2A0A14", surface: "#3A0F1D", text: "#FBEDE7" },
  },
  {
    name: "Тёплый лён",
    theme: { accent: "#7A3B33", background: "#F7F1E7", surface: "#FFFDF8", text: "#3A231D" },
  },
];

export const DEFAULT_THEME = THEME_PRESETS[0].theme;

export const DEFAULT_BUTTONS = {
  start: "Открыть письмо",
  yes: "Да, с радостью",
  no: "Мне нужно подумать",
  next: "Дальше",
  back: "Назад",
  submit: "Отправить ответ",
};

export function defaultSteps() {
  return [
    {
      key: "consent",
      title: "Согласна ли ты встретиться со мной?",
      text: "Без обязательств и неловкости. Просто вечер, который мы подарим друг другу.",
      enabled: true,
    },
    {
      key: "date",
      title: "Когда тебе удобно?",
      text: "Выбери день, который не захочется никуда переносить.",
      enabled: true,
    },
    {
      key: "time",
      title: "Во сколько встретимся?",
      text: "Вечер становится лучше, когда начинается вовремя.",
      enabled: true,
    },
    {
      key: "place",
      title: "Где нам будет хорошо?",
      text: "Три места, которые я выбрал с мыслью о тебе. Или предложи своё.",
      enabled: true,
    },
    {
      key: "questions",
      title: "Пара мелочей",
      text: "Чтобы вечер получился именно таким, как ты любишь.",
      enabled: true,
    },
  ];
}

export function emptyInvitation() {
  return {
    slug: "",
    title: "Приглашение на встречу",
    subtitle: "маленькое приглашение",
    intro_text: "",
    review_title: "Всё верно?",
    review_text: "Последний взгляд перед тем, как ответ уйдёт.",
    thanks_title: "Ответ получен",
    thanks_text: "Спасибо за твой ответ. Я всё увижу и напишу тебе совсем скоро.",
    sender_name: "",
    sender_signature: "",
    cover_image_url: "",
    theme: { ...DEFAULT_THEME },
    button_labels: { ...DEFAULT_BUTTONS },
    steps: defaultSteps(),
    places: [],
    available_dates: [],
    time_slots: ["18:00", "19:30"],
    questions: [],
    published: false,
  };
}

export function normalizeInvitation(record) {
  const base = emptyInvitation();
  if (!record) return base;
  const steps = Array.isArray(record.steps) && record.steps.length ? record.steps : base.steps;
  return {
    ...base,
    ...record,
    theme: { ...base.theme, ...(record.theme || {}) },
    button_labels: { ...base.button_labels, ...(record.button_labels || {}) },
    steps: steps.map((step) => ({
      key: step.key,
      title: step.title || "",
      text: step.text || "",
      enabled: step.enabled !== false,
    })),
    places: Array.isArray(record.places) ? record.places : [],
    questions: Array.isArray(record.questions) ? record.questions : [],
    available_dates: Array.isArray(record.available_dates) ? record.available_dates : [],
    time_slots: Array.isArray(record.time_slots) ? record.time_slots : [],
  };
}

export function invitationPayload(draft) {
  return {
    id: draft.id || undefined,
    slug: draft.slug,
    title: draft.title,
    subtitle: draft.subtitle || "",
    intro_text: draft.intro_text || "",
    review_title: draft.review_title || "",
    review_text: draft.review_text || "",
    thanks_title: draft.thanks_title || "",
    thanks_text: draft.thanks_text || "",
    sender_name: draft.sender_name || "",
    sender_signature: draft.sender_signature || "",
    cover_image_url: draft.cover_image_url || "",
    theme: draft.theme,
    button_labels: draft.button_labels,
    steps: draft.steps,
    places: draft.places,
    available_dates: draft.available_dates,
    time_slots: draft.time_slots,
    questions: draft.questions,
    published: !!draft.published,
  };
}

export function activeSteps(invitation) {
  return (invitation?.steps || []).filter((step) => step.enabled !== false);
}

export function stepByKey(invitation, key) {
  return (invitation?.steps || []).find((step) => step.key === key) || null;
}

export function formatDateRu(iso) {
  if (!iso) return "";
  const [year, month, day] = String(iso).split("-").map(Number);
  if (!year || !month || !day) return String(iso);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function weekdayRu(iso) {
  if (!iso) return "";
  const [year, month, day] = String(iso).split("-").map(Number);
  if (!year || !month || !day) return "";
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("ru-RU", {
    weekday: "long",
    timeZone: "UTC",
  });
}

export function shortDateRu(iso) {
  if (!iso) return "";
  const [year, month, day] = String(iso).split("-").map(Number);
  if (!year || !month || !day) return String(iso);
  const date = new Date(Date.UTC(year, month - 1, day));
  return {
    day: String(day),
    month: date.toLocaleDateString("ru-RU", { month: "short", timeZone: "UTC" }).replace(".", ""),
    weekday: date.toLocaleDateString("ru-RU", { weekday: "short", timeZone: "UTC" }).replace(".", ""),
  };
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function friendlyError(error, fallback) {
  const message = String(error?.message || "").trim();
  if (message.startsWith("[")) {
    try {
      const issues = JSON.parse(message);
      if (issues?.[0]?.message) return issues[0].message;
    } catch {
      /* not a validation payload */
    }
  }
  return message || fallback;
}

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}