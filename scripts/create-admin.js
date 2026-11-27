import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { emptyInvitation } from '../src/lib/invitationDefaults.js';

const prisma = new PrismaClient();

const dateFromNow = (days) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

async function seedDemoInvitation(ownerId) {
  const found = await prisma.invitation.findUnique({ where: { slug: 'demo' } });
  if (found) return;

  const draft = emptyInvitation();
  await prisma.invitation.create({ data: {
    ownerId,
    slug: 'demo',
    title: 'Можно украсть у тебя один вечер?',
    subtitle: 'маленькое приглашение',
    introText: 'Я хотел придумать приглашение, которое не будет похоже на обычное сообщение.\n\nБез давления и обязательств. Просто возможность провести один хороший вечер вместе.',
    reviewTitle: 'Всё верно?',
    reviewText: 'Последний взгляд перед тем, как ответ уйдёт.',
    thanksTitle: 'Ответ получен',
    thanksText: 'Спасибо за ответ. Я всё увижу и напишу тебе совсем скоро.',
    senderName: 'От того, кто хочет увидеть тебя',
    senderSignature: 'Без спешки. Просто один вечер.',
    coverImageUrl: '',
    theme: draft.theme,
    buttonLabels: draft.button_labels,
    steps: draft.steps,
    places: [
      { id: 'quiet-walk', name: 'Прогулка без маршрута', description: 'Немного пройтись и поговорить, не глядя на часы', address: '', image_url: '' },
      { id: 'coffee', name: 'Кофе и разговоры', description: 'Уютное место, где можно задержаться подольше', address: '', image_url: '' },
      { id: 'surprise', name: 'Пусть будет сюрприз', description: 'Место я выберу сам, оставив маленькую интригу', address: '', image_url: '' },
    ],
    availableDates: [dateFromNow(5), dateFromNow(7), dateFromNow(10)],
    timeSlots: ['18:00', '19:30', '20:00'],
    questions: [{ id: 'evening-mood', text: 'Какой вечер тебе ближе?', type: 'choice', options: ['Спокойный', 'Немного спонтанный', 'С сюрпризом'], required: false, enabled: true }],
    published: true,
  } });
  console.log('Создано демонстрационное приглашение: /i/demo');
}

try {
  const email = (process.env.SUPERADMIN_EMAIL || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD || process.env.ADMIN_PASSWORD || '';
  const name = process.env.SUPERADMIN_NAME || process.env.ADMIN_NAME || 'Platform Owner';
  if (!email || !password) throw new Error('Укажи SUPERADMIN_EMAIL и SUPERADMIN_PASSWORD в .env.');
  if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) throw new Error('Пароль Super Admin должен содержать от 12 до 72 байт.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, name, passwordHash, role: 'superadmin', active: true },
    update: { name, passwordHash, role: 'superadmin', active: true },
    select: { id: true, email: true, name: true },
  });
  await seedDemoInvitation(user.id);
  console.log(`Super Admin готов: ${user.email} (${user.name})`);
} catch (error) {
  console.error(error.message || error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
