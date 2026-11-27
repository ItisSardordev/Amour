import { useState } from 'react';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Activity, Ban, CheckCircle2, Loader2, ShieldCheck, Users } from 'lucide-react';
import { toast } from 'sonner';
import { getPlatformStats, listPlatformUsers, setPlatformUserActive } from '@/lib/server-fns';

export const Route = createFileRoute('/_authed/platform/')({
  loader: async () => {
    const [stats, users] = await Promise.all([getPlatformStats(), listPlatformUsers()]);
    return { stats, users };
  },
  component: PlatformAdminPage,
  head: () => ({ meta: [{ title: 'Управление платформой · À deux' }] }),
});

function PlatformAdminPage() {
  const { stats, users } = Route.useLoaderData();
  const router = useRouter();
  const changeStatus = useServerFn(setPlatformUserActive);
  const [busyId, setBusyId] = useState('');

  async function toggle(user) {
    setBusyId(user.id);
    try {
      await changeStatus({ data: { userId: user.id, active: !user.active } });
      await router.invalidate();
      toast.success(user.active ? 'Аккаунт отключён' : 'Аккаунт активирован');
    } catch (error) {
      toast.error(error?.message || 'Не удалось изменить статус');
    } finally {
      setBusyId('');
    }
  }

  const metrics = [
    { label: 'Аккаунты', value: stats.users, icon: Users },
    { label: 'Активные', value: stats.activeUsers, icon: Activity },
    { label: 'Приглашения', value: stats.invitations, icon: ShieldCheck },
    { label: 'Ответы гостей', value: stats.responses, icon: CheckCircle2 },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-[10px] uppercase tracking-widest-sm text-foreground/40">super admin</p>
      <h1 className="mt-2 font-display text-[2.1rem] leading-none text-primary sm:text-4xl">Управление платформой</h1>
      <p className="mt-2 max-w-xl text-[13px] text-foreground/55">Общая статистика сервиса и управление доступом пользовательских аккаунтов.</p>

      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-primary/10 bg-card p-4 sm:p-5">
            <metric.icon className="h-4 w-4 text-primary/60" />
            <div className="mt-3 font-display text-3xl text-primary">{metric.value}</div>
            <div className="mt-1 text-xs text-foreground/55">{metric.label}</div>
          </div>
        ))}
      </div>

      <section className="mt-9 overflow-hidden rounded-2xl border border-primary/10 bg-card">
        <div className="border-b border-primary/10 px-5 py-4">
          <h2 className="font-display text-xl text-primary">Пользователи</h2>
          <p className="mt-1 text-xs text-foreground/50">Показаны последние 300 зарегистрированных аккаунтов.</p>
        </div>
        {users.length ? (
          <div className="divide-y divide-primary/10">
            {users.map((user) => (
              <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-foreground">{user.name || 'Без имени'}</div>
                  <div className="truncate text-xs text-foreground/55">{user.email}</div>
                  <div className="mt-1 text-[11px] text-foreground/40">Приглашений: {user.invitation_count} · Регистрация: {new Date(user.created_at).toLocaleDateString('ru-RU')}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider ${user.active ? 'bg-emerald-500/10 text-emerald-700' : 'bg-destructive/10 text-destructive'}`}>
                    {user.active ? 'Активен' : 'Отключён'}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggle(user)}
                    disabled={busyId === user.id}
                    className="inline-flex min-w-28 items-center justify-center gap-2 rounded-full border border-primary/20 px-3 py-2 text-[11px] text-primary transition-colors hover:bg-primary/5 disabled:opacity-50"
                  >
                    {busyId === user.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Ban className="h-3.5 w-3.5" />}
                    {user.active ? 'Отключить' : 'Включить'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-12 text-center text-sm text-foreground/50">Пока нет зарегистрированных пользователей.</div>
        )}
      </section>
    </div>
  );
}
