import 'dotenv/config';
import { createStart, createCsrfMiddleware } from '@tanstack/react-start';
import { authRequestMiddleware } from '@/lib/auth-middleware';

const csrfMiddleware = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' });

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, authRequestMiddleware],
}));
