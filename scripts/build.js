import { spawnSync } from 'node:child_process';

const isWindows = process.platform === 'win32';
const npx = isWindows ? 'npx.cmd' : 'npx';

function run(command, args) {
  console.log(`\\n> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    shell: isWindows,
    env: process.env,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run(npx, ['prisma', 'generate']);

if (process.env.VERCEL === '1') {
  const isProduction = process.env.VERCEL_ENV === 'production';

  if (process.env.DATABASE_URL) {
    // Apply committed Prisma migrations before deploying the server functions.
    run(npx, ['prisma', 'migrate', 'deploy']);
  } else if (isProduction) {
    throw new Error('DATABASE_URL is missing in Vercel Production environment variables.');
  } else {
    console.warn('DATABASE_URL is not configured for this Preview deployment; database migrations skipped.');
  }

  if (isProduction) {
    if (!process.env.SUPERADMIN_EMAIL || !process.env.SUPERADMIN_PASSWORD) {
      throw new Error('Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD in Vercel Production environment variables.');
    }
    // Ensure the platform owner exists, including on a brand-new database.
    run(process.execPath, ['scripts/create-admin.js']);
  }
}

run(npx, ['vite', 'build']);
