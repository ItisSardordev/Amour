import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db.server';
import { requireUser, requireSuperAdmin, hashSessionToken, getSessionCookieName } from '@/lib/auth-middleware';
import { formatDateRu } from '@/lib/invitationDefaults';

function httpError(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

const serializeInvitation = (item) => item ? ({
  id: item.id, slug: item.slug, title: item.title, subtitle: item.subtitle,
  intro_text: item.introText, review_title: item.reviewTitle, review_text: item.reviewText,
  thanks_title: item.thanksTitle, thanks_text: item.thanksText, sender_name: item.senderName,
  sender_signature: item.senderSignature, cover_image_url: item.coverImageUrl,
  theme: item.theme, button_labels: item.buttonLabels, steps: item.steps, places: item.places,
  available_dates: item.availableDates, time_slots: item.timeSlots, questions: item.questions,
  published: item.published, created_date: item.createdAt?.toISOString?.() || item.createdAt,
  updated_date: item.updatedAt?.toISOString?.() || item.updatedAt,
}) : null;

const serializeResponse = (item) => item ? ({
  id: item.id,
  invitation_id: item.invitationId,
  invitation_slug: item.invitationSlug,
  invitation_title: item.invitationTitle,
  guest_name: item.guestName,
  consent: item.consent,
  chosen_date: item.chosenDate,
  chosen_date_label: item.chosenDateLabel,
  chosen_time: item.chosenTime,
  chosen_place: item.chosenPlace,
  custom_place: item.customPlace,
  answers: item.answers,
  telegram_status: item.telegramStatus,
  telegram_error: item.telegramError,
  submitted_at: item.submittedAt?.toISOString?.() || item.submittedAt,
  created_date: item.createdAt?.toISOString?.() || item.createdAt,
}) : null;

function cookieValue(header, name) {
  const item = (header || '').split(';').map((value) => value.trim()).find((value) => value.startsWith(`${name}=`));
  if (!item) return '';
  try { return decodeURIComponent(item.slice(name.length + 1)); } catch { return ''; }
}

function sessionCookie(token, maxAge) {
  const secure = process.env.COOKIE_SECURE === 'true';
  return `${getSessionCookieName()}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

/* -------------------------------- authentication ------------------------------- */

const accountSchema = z.object({
  email: z.string().email('Введите корректный email').max(180),
  password: z.string().min(12, 'Пароль должен содержать минимум 12 символов').max(72),
});

async function createUserSession(user) {
  const rawToken = randomBytes(32).toString('base64url');
  const maxAge = 30 * 24 * 60 * 60;
  const expiresAt = new Date(Date.now() + maxAge * 1000);
  await prisma.userSession.create({ data: {
    tokenHash: hashSessionToken(rawToken), userId: user.id, expiresAt,
  } });
  setResponseHeader('Set-Cookie', sessionCookie(rawToken, maxAge));
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export const registerUser = createServerFn({ method: 'POST' })
  .validator(accountSchema.extend({ name: z.string().trim().min(2, 'Укажите имя').max(80).default('Creator') }))
  .handler(async ({ data }) => {
    const email = data.email.trim().toLowerCase();
    if (Buffer.byteLength(data.password, 'utf8') > 72) throw httpError('Пароль слишком длинный', 400);
    try {
      const user = await prisma.user.create({ data: {
        email, name: data.name.trim(), passwordHash: await bcrypt.hash(data.password, 12), role: 'user', active: true,
      } });
      return { ok: true, user: await createUserSession(user) };
    } catch (error) {
      if (error?.code === 'P2002') throw httpError('Аккаунт с таким email уже существует', 409);
      throw error;
    }
  });

export const loginUser = createServerFn({ method: 'POST' })
  .validator(z.object({ email: z.string().email().max(180), password: z.string().min(1).max(72) }))
  .handler(async ({ data }) => {
    if (Buffer.byteLength(data.password, 'utf8') > 72) throw httpError('Пароль слишком длинный', 400);
    const email = data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user?.active && await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) throw httpError('Неверный email или пароль', 401);
    return { ok: true, user: await createUserSession(user) };
  });

export const getCurrentUser = createServerFn({ method: 'GET' })
  .handler(async ({ context }) => context.user || null);

export const logoutUser = createServerFn({ method: 'POST' })
  .handler(async () => {
    const token = cookieValue(getRequestHeader('cookie'), getSessionCookieName());
    if (token) {
      await prisma.userSession.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
    }
    setResponseHeader('Set-Cookie', sessionCookie('', 0));
    return { ok: true };
  });

/* ---------------------------------- admin ---------------------------------- */

export const listInvitations = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const invitations = await prisma.invitation.findMany({
      where: { ownerId: context.user.id }, orderBy: { createdAt: 'desc' }, take: 100,
      include: { _count: { select: { responses: true } } },
    });
    return invitations.map((item) => ({ ...serializeInvitation(item), response_count: item._count.responses }));
  });

export const getInvitationAdmin = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => serializeInvitation(await prisma.invitation.findFirst({ where: { id: data.id, ownerId: context.user.id } })));

const stepSchema = z.object({
  key: z.string().min(1).max(40), title: z.string().max(240).default(''),
  text: z.string().max(2000).default(''), enabled: z.boolean().default(true),
});
const placeSchema = z.object({
  id: z.string().min(1).max(60), name: z.string().min(1).max(140),
  description: z.string().max(600).default(''), address: z.string().max(240).default(''),
  image_url: z.string().max(2000).default(''),
});
const questionSchema = z.object({
  id: z.string().min(1).max(60), text: z.string().min(1).max(300),
  type: z.enum(['choice', 'text', 'choice_text']).default('choice'),
  options: z.array(z.string().max(200)).max(12).default([]),
  required: z.boolean().default(false), enabled: z.boolean().default(true),
});
const invitationInput = z.object({
  id: z.string().max(80).optional(),
  slug: z.string().min(2, 'Минимум 2 символа').max(60).regex(/^[a-z0-9-]+$/, 'Только латиница, цифры и дефис'),
  title: z.string().min(1, 'Введите заголовок').max(200),
  subtitle: z.string().max(200).default(''), intro_text: z.string().max(4000).default(''),
  review_title: z.string().max(200).default(''), review_text: z.string().max(1000).default(''),
  thanks_title: z.string().max(200).default(''), thanks_text: z.string().max(1000).default(''),
  sender_name: z.string().max(140).default(''), sender_signature: z.string().max(240).default(''),
  cover_image_url: z.string().max(2000).default(''),
  theme: z.object({ accent: z.string().max(24), background: z.string().max(24), surface: z.string().max(24), text: z.string().max(24) }),
  button_labels: z.object({ start: z.string().max(60), yes: z.string().max(60), no: z.string().max(60), next: z.string().max(60), back: z.string().max(60), submit: z.string().max(60) }),
  steps: z.array(stepSchema).max(8), places: z.array(placeSchema).max(12),
  available_dates: z.array(z.string().max(20)).max(120), time_slots: z.array(z.string().max(20)).max(24),
  questions: z.array(questionSchema).max(15), published: z.boolean().default(false),
});

function invitationDbPayload(data) {
  const { id: _id, ...payload } = data;
  return {
    slug: payload.slug, title: payload.title, subtitle: payload.subtitle, introText: payload.intro_text,
    reviewTitle: payload.review_title, reviewText: payload.review_text, thanksTitle: payload.thanks_title,
    thanksText: payload.thanks_text, senderName: payload.sender_name, senderSignature: payload.sender_signature,
    coverImageUrl: payload.cover_image_url, theme: payload.theme, buttonLabels: payload.button_labels,
    steps: payload.steps, places: payload.places, availableDates: payload.available_dates,
    timeSlots: payload.time_slots, questions: payload.questions, published: payload.published,
  };
}

export const saveInvitation = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(invitationInput)
  .handler(async ({ data, context }) => {
    const payload = invitationDbPayload(data);
    const conflict = await prisma.invitation.findUnique({ where: { slug: data.slug } });
    if (conflict && conflict.id !== data.id) throw httpError('Этот адрес уже занят. Выберите другую ссылку.', 409);
    if (data.id) {
      const updated = await prisma.invitation.updateMany({
        where: { id: data.id, ownerId: context.user.id }, data: payload,
      });
      if (!updated.count) throw httpError('Приглашение не найдено', 404);
      return serializeInvitation(await prisma.invitation.findUnique({ where: { id: data.id } }));
    }
    return serializeInvitation(await prisma.invitation.create({ data: { ...payload, ownerId: context.user.id } }));
  });

export const deleteInvitation = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const deleted = await prisma.invitation.deleteMany({ where: { id: data.id, ownerId: context.user.id } });
    if (!deleted.count) throw httpError('Приглашение не найдено', 404);
    return { ok: true };
  });

export const listResponses = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .validator(z.object({ invitationId: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => (await prisma.invitationResponse.findMany({
    where: { invitationId: data.invitationId, invitation: { is: { ownerId: context.user.id } } }, orderBy: { submittedAt: 'desc' }, take: 200,
  })).map(serializeResponse));

export const listAllResponses = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .handler(async ({ context }) => (await prisma.invitationResponse.findMany({
    where: { invitation: { is: { ownerId: context.user.id } } }, orderBy: { submittedAt: 'desc' }, take: 200,
  })).map(serializeResponse));

export const deleteResponse = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const response = await prisma.invitationResponse.findFirst({
      where: { id: data.id, invitation: { is: { ownerId: context.user.id } } }, select: { id: true },
    });
    if (!response) throw httpError('Ответ не найден', 404);
    await prisma.invitationResponse.delete({ where: { id: response.id } });
    return { ok: true };
  });

/* ----------------------------- platform admin ----------------------------- */

export const getPlatformStats = createServerFn({ method: 'GET' })
  .middleware([requireSuperAdmin])
  .handler(async () => {
    const [users, invitations, responses, activeUsers] = await Promise.all([
      prisma.user.count({ where: { role: 'user' } }),
      prisma.invitation.count(),
      prisma.invitationResponse.count(),
      prisma.user.count({ where: { role: 'user', active: true } }),
    ]);
    return { users, activeUsers, invitations, responses };
  });

export const listPlatformUsers = createServerFn({ method: 'GET' })
  .middleware([requireSuperAdmin])
  .handler(async () => prisma.user.findMany({
    where: { role: 'user' }, orderBy: { createdAt: 'desc' }, take: 300,
    select: {
      id: true, email: true, name: true, active: true, createdAt: true,
      _count: { select: { invitations: true } },
    },
  }).then((rows) => rows.map((row) => ({
    id: row.id, email: row.email, name: row.name, active: row.active,
    created_at: row.createdAt.toISOString(), invitation_count: row._count.invitations,
  }))));

export const setPlatformUserActive = createServerFn({ method: 'POST' })
  .middleware([requireSuperAdmin])
  .validator(z.object({ userId: z.string().min(1).max(80), active: z.boolean() }))
  .handler(async ({ data }) => {
    const target = await prisma.user.findFirst({ where: { id: data.userId, role: 'user' }, select: { id: true } });
    if (!target) throw httpError('Пользователь не найден', 404);
    await prisma.user.update({ where: { id: target.id }, data: { active: data.active } });
    if (!data.active) await prisma.userSession.deleteMany({ where: { userId: target.id } });
    return { ok: true };
  });

/* --------------------------------- telegram -------------------------------- */

const TELEGRAM_API = 'https://api.telegram.org';
function maskToken(token) { return token ? `••••••••${token.slice(-4)}` : ''; }

async function telegramRequest(token, method, body) {
  const response = await fetch(`${TELEGRAM_API}/bot${token}/${method}`, {
    method: body ? 'POST' : 'GET',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.ok) throw new Error(json?.description || `Telegram ответил кодом ${response.status}`);
  return json.result;
}

async function loadTelegramRecord(userId) {
  return prisma.telegramSettings.findUnique({ where: { userId } });
}

function publicSettings(record) {
  return {
    chatId: record?.chatId || '', botUsername: record?.botUsername || '', hasToken: Boolean(record?.botToken),
    tokenMask: maskToken(record?.botToken), connected: Boolean(record?.connected),
    lastStatus: record?.lastStatus || 'never', lastError: record?.lastError || '',
    lastCheckedAt: record?.lastCheckedAt?.toISOString?.() || record?.lastCheckedAt || '',
  };
}

export const getTelegramSettings = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .handler(async ({ context }) => publicSettings(await loadTelegramRecord(context.user.id)));

export const saveTelegramSettings = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ botToken: z.string().max(200).optional().default(''), chatId: z.string().max(80).optional().default('') }))
  .handler(async ({ data, context }) => {
    const existing = await loadTelegramRecord(context.user.id);
    const botToken = data.botToken.trim() || existing?.botToken || '';
    const chatId = data.chatId.trim();
    if (!botToken) throw httpError('Укажите токен бота');
    if (!chatId) throw httpError('Укажите Chat ID');
    let botUsername = existing?.botUsername || '';
    let connected = false;
    let lastError = '';
    try {
      const me = await telegramRequest(botToken, 'getMe');
      botUsername = me?.username || botUsername;
      connected = true;
    } catch (error) { lastError = error.message || 'Не удалось связаться с Telegram'; }
    const values = { botToken, chatId, botUsername, connected, lastCheckedAt: new Date(), lastStatus: connected ? 'ok' : 'error', lastError };
    const saved = await prisma.telegramSettings.upsert({
      where: { userId: context.user.id },
      create: { userId: context.user.id, ...values },
      update: values,
    });
    return publicSettings(saved);
  });

export const testTelegramConnection = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ botToken: z.string().max(200).optional().default(''), chatId: z.string().max(80).optional().default('') }))
  .handler(async ({ data, context }) => {
    const existing = await loadTelegramRecord(context.user.id);
    const token = data.botToken.trim() || existing?.botToken || '';
    const chatId = data.chatId.trim() || existing?.chatId || '';
    if (!token) return { ok: false, message: 'Сначала укажите токен бота' };
    if (!chatId) return { ok: false, message: 'Сначала укажите Chat ID' };
    try {
      const me = await telegramRequest(token, 'getMe');
      await telegramRequest(token, 'sendMessage', { chat_id: chatId, text: 'Проверка связи. Приглашения будут присылать ответы сюда.', disable_web_page_preview: true });
      await prisma.telegramSettings.upsert({
        where: { userId: context.user.id },
        create: { userId: context.user.id, botToken: token, chatId, botUsername: me?.username || '', connected: true, lastCheckedAt: new Date(), lastStatus: 'ok', lastError: '' },
        update: { botToken: token, chatId, botUsername: me?.username || '', connected: true, lastCheckedAt: new Date(), lastStatus: 'ok', lastError: '' },
      });
      return { ok: true, message: `Сообщение отправлено. Бот @${me?.username || 'telegram'}` };
    } catch (error) {
      const message = error.message || 'Не удалось отправить сообщение';
      await prisma.telegramSettings.updateMany({ where: { userId: context.user.id }, data: { connected: false, lastCheckedAt: new Date(), lastStatus: 'error', lastError: message } });
      return { ok: false, message };
    }
  });

export const detectTelegramChats = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.object({ botToken: z.string().max(200).optional().default('') }))
  .handler(async ({ data, context }) => {
    const existing = await loadTelegramRecord(context.user.id);
    const token = data.botToken.trim() || existing?.botToken || '';
    if (!token) return { ok: false, message: 'Сначала укажите токен бота', chats: [] };
    try {
      const updates = await telegramRequest(token, 'getUpdates');
      const seen = new Map();
      for (const update of updates || []) {
        const chat = update.message?.chat || update.channel_post?.chat || update.my_chat_member?.chat || update.edited_message?.chat;
        if (chat && !seen.has(String(chat.id))) seen.set(String(chat.id), {
          id: String(chat.id), title: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username || 'чат',
        });
      }
      const chats = Array.from(seen.values());
      return { ok: true, chats, message: chats.length ? 'Выберите чат из списка' : 'Сообщений пока нет. Напишите боту любое сообщение и попробуйте снова' };
    } catch (error) { return { ok: false, message: error.message || 'Не удалось получить чаты', chats: [] }; }
  });

export const uploadInvitationImage = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator((data) => {
    if (!(data instanceof FormData)) throw httpError('Ожидается файл изображения');
    return data;
  })
  .handler(async ({ data }) => {
    const file = data.get('file');
    if (!file || typeof file.arrayBuffer !== 'function') throw httpError('Файл не выбран');
    if (file.size > 8 * 1024 * 1024) throw httpError('Максимальный размер изображения — 8 МБ');
    const allowed = new Map([['image/jpeg', '.jpg'], ['image/png', '.png'], ['image/webp', '.webp'], ['image/gif', '.gif']]);
    const extension = allowed.get(file.type);
    if (!extension) throw httpError('Поддерживаются JPG, PNG, WebP и GIF');
    const { mkdir, writeFile } = await import('node:fs/promises');
    const { join } = await import('node:path');
    const { randomUUID } = await import('node:crypto');
    const uploadDir = process.env.UPLOAD_DIR || join(process.cwd(), 'data', 'uploads');
    await mkdir(uploadDir, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(join(uploadDir, filename), Buffer.from(await file.arrayBuffer()), { flag: 'wx' });
    return { file_url: `/uploads/${filename}` };
  });

/* --------------------------------- public --------------------------------- */

export const getInvitationBySlug = createServerFn({ method: 'GET' })
  .validator(z.object({ slug: z.string().min(1).max(80), preview: z.boolean().optional() }))
  .handler(async ({ data, context }) => {
    const invitation = await prisma.invitation.findUnique({ where: { slug: data.slug } });
    if (!invitation) return null;
    if (data.preview) {
      const isOwner = context.user?.id === invitation.ownerId;
      const isPlatformAdmin = context.user?.role === 'superadmin';
      if (!isOwner && !isPlatformAdmin) throw httpError('Недостаточно прав', 403);
      return serializeInvitation(invitation);
    }
    if (!invitation.published) return null;
    return serializeInvitation(invitation);
  });

function escapeHtml(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildMessage(invitation, record) {
  const lines = [
    '<b>Новый ответ на приглашение</b>', `<i>${escapeHtml(invitation.title)}</i>`, '',
    `Согласие: <b>${record.consent ? 'да' : 'нет'}</b>`,
  ];
  if (record.guestName) lines.push(`Подпись: ${escapeHtml(record.guestName)}`);
  if (record.chosenDateLabel) lines.push(`День: ${escapeHtml(record.chosenDateLabel)}`);
  if (record.chosenTime) lines.push(`Время: ${escapeHtml(record.chosenTime)}`);
  if (record.chosenPlace) lines.push(`Место: ${escapeHtml(record.chosenPlace)}`);
  if (record.customPlace) lines.push(`Своё место: ${escapeHtml(record.customPlace)}`);
  if (record.answers?.length) {
    lines.push('');
    for (const answer of record.answers) if (answer.answer) lines.push(`${escapeHtml(answer.question_text)} — ${escapeHtml(answer.answer)}`);
  }
  lines.push('', `Отправлено: ${new Date(record.submittedAt).toLocaleString('ru-RU', { timeZone: 'UTC' })}`);
  return lines.join('\n');
}

export const submitInvitationResponse = createServerFn({ method: 'POST' })
  .validator(z.object({
    slug: z.string().min(1).max(80), consent: z.boolean(),
    date: z.string().max(40).optional().default(''), time: z.string().max(40).optional().default(''),
    place: z.string().max(180).optional().default(''), custom_place: z.string().max(400).optional().default(''),
    guest_name: z.string().max(140).optional().default(''),
    answers: z.array(z.object({ question_id: z.string().max(60), question_text: z.string().max(300), answer: z.string().max(1200) })).max(20).optional().default([]),
  }))
  .handler(async ({ data }) => {
    const invitation = await prisma.invitation.findUnique({ where: { slug: data.slug } });
    if (!invitation) throw httpError('Приглашение не найдено', 404);
    if (!invitation.published) throw httpError('Приглашение больше не принимает ответы', 403);
    const submittedAt = new Date();
    const record = await prisma.invitationResponse.create({ data: {
      invitationId: invitation.id, invitationSlug: invitation.slug, invitationTitle: invitation.title,
      guestName: data.guest_name.trim(), consent: data.consent, chosenDate: data.date,
      chosenDateLabel: data.date ? formatDateRu(data.date) : '', chosenTime: data.time,
      chosenPlace: data.place, customPlace: data.custom_place.trim(), answers: data.answers,
      telegramStatus: 'pending', telegramError: '', submittedAt,
    } });

    let telegramStatus = 'not_configured';
    let telegramError = '';
    try {
      const settings = await loadTelegramRecord(invitation.ownerId);
      if (settings?.botToken && settings?.chatId) {
        await telegramRequest(settings.botToken, 'sendMessage', {
          chat_id: settings.chatId, text: buildMessage(invitation, record), parse_mode: 'HTML', disable_web_page_preview: true,
        });
        telegramStatus = 'sent';
      }
    } catch (error) { telegramStatus = 'failed'; telegramError = error.message || 'Ошибка отправки'; }

    await prisma.invitationResponse.update({ where: { id: record.id }, data: { telegramStatus, telegramError } });
    return { ok: true, id: record.id, telegramStatus };
  });
