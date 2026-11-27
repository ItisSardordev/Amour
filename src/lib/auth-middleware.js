import { createMiddleware } from '@tanstack/react-start';
import { prisma } from '@/lib/db.server';
import { createHash } from 'node:crypto';

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'ad_session';

function readCookie(header, name) {
  const part = (header || '').split(';').map((value) => value.trim()).find((value) => value.startsWith(`${name}=`));
  if (!part) return '';
  try { return decodeURIComponent(part.slice(name.length + 1)); } catch { return ''; }
}

export const hashSessionToken = (token) => createHash('sha256').update(token).digest('hex');
export const getSessionCookieName = () => COOKIE_NAME;

// Session cookie contains a random opaque token. Only its SHA-256 hash is stored in PostgreSQL.
export const authRequestMiddleware = createMiddleware({ type: 'request' }).server(async ({ next, request }) => {
  let user = null;
  let sessionId = null;
  const token = readCookie(request.headers.get('cookie'), COOKIE_NAME);

  if (token) {
    const session = await prisma.userSession.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: true },
    });
    if (session && session.expiresAt > new Date() && session.user?.active) {
      sessionId = session.id;
      user = {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
      };
    } else if (session) {
      await prisma.userSession.delete({ where: { id: session.id } }).catch(() => {});
    }
  }

  return next({ context: { user, sessionId } });
});

export const requireUser = createMiddleware({ type: 'function' }).server(async ({ next, context }) => {
  if (!context.user) {
    throw Object.assign(new Error('Для продолжения войдите в аккаунт'), { status: 401, code: 'UNAUTHORIZED' });
  }
  return next({ context: { user: context.user } });
});

export const requireSuperAdmin = createMiddleware({ type: 'function' }).server(async ({ next, context }) => {
  if (!context.user || context.user.role !== 'superadmin') {
    throw Object.assign(new Error('Недостаточно прав'), { status: 403, code: 'FORBIDDEN' });
  }
  return next({ context: { user: context.user } });
});
