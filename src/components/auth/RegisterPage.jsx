import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Lock, Mail, UserPlus, UserRound } from 'lucide-react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { registerUser } from '@/lib/server-fns';
import { useAuth } from '@/lib/AuthContext';

export function RegisterPage() {
  const { refresh } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    setBusy(true);
    try {
      await registerUser({ data: { name, email, password } });
      await refresh();
      window.location.href = '/admin';
    } catch (err) {
      setError(err?.message || 'Не удалось создать аккаунт');
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Создать аккаунт"
      subtitle="Бесплатно зарегистрируйтесь и соберите своё приглашение"
      footer={<span>Уже есть аккаунт? <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">Войти</Link></span>}
    >
      {error ? <p role="alert" className="mb-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p> : null}
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="register-name">Ваше имя</Label>
          <div className="relative">
            <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="register-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="h-12 pl-10" placeholder="Как к вам обращаться" minLength={2} maxLength={80} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="register-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 pl-10" placeholder="you@example.com" maxLength={180} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-password">Пароль</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="register-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 pl-10" placeholder="Минимум 12 символов" minLength={12} maxLength={72} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-confirm">Повторите пароль</Label>
          <Input id="register-confirm" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="h-12" placeholder="Повторите пароль" minLength={12} maxLength={72} required />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">Создавая аккаунт, вы получаете личную рабочую область. Публичные приглашения доступны гостям по ссылке без регистрации.</p>
        <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center rounded-full bg-primary px-5 text-sm text-primary-foreground disabled:opacity-50">
          {busy ? 'Создаём аккаунт…' : 'Зарегистрироваться'}
        </button>
      </form>
    </AuthLayout>
  );
}
