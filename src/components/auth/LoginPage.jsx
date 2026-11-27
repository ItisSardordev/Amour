import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Lock, Mail, LogIn } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginUser } from '@/lib/server-fns';
import { useAuth } from '@/lib/AuthContext';

export function LoginPage() {
  const { refresh } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const params = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search);
  const returnTo = params?.get('returnTo') || '/admin';

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await loginUser({ data: { email, password } });
      await refresh();
      window.location.href = returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/admin';
    } catch (err) {
      setError(err?.message || 'Не удалось войти');
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      icon={LogIn}
      title="Войти в À deux"
      subtitle="Откройте свой редактор приглашений"
      footer={<span>Нет аккаунта? <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">Создать аккаунт</Link></span>}
    >
      {error ? <p role="alert" className="mb-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p> : null}
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="login-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 pl-10" placeholder="you@example.com" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="login-password">Пароль</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 pl-10" placeholder="Ваш пароль" required />
          </div>
        </div>
        <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center rounded-full bg-primary px-5 text-sm text-primary-foreground disabled:opacity-50">
          {busy ? 'Входим…' : 'Войти'}
        </button>
      </form>
    </AuthLayout>
  );
}
