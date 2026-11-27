import { createFileRoute } from '@tanstack/react-router';
import { readFile, stat } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';

const MIME_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };

export const Route = createFileRoute('/uploads/$filename')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const filename = basename(params.filename || '');
        if (filename !== params.filename || !/^[a-zA-Z0-9-]+\.(jpg|jpeg|png|webp|gif)$/i.test(filename)) {
          return new Response('Not found', { status: 404 });
        }
        const path = join(process.env.UPLOAD_DIR || join(process.cwd(), 'data', 'uploads'), filename);
        try {
          const fileStat = await stat(path);
          if (!fileStat.isFile() || fileStat.size > 8 * 1024 * 1024) return new Response('Not found', { status: 404 });
          const body = await readFile(path);
          return new Response(body, { headers: {
            'Content-Type': MIME_TYPES[extname(filename).toLowerCase()],
            'Content-Length': String(fileStat.size),
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff',
          } });
        } catch { return new Response('Not found', { status: 404 }); }
      },
    },
  },
});
