import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Inbox, LayoutGrid, Loader2, LogOut, Send, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const NAV = [
  { to: "/admin", label: "Приглашения", icon: LayoutGrid, exact: true },
  { to: "/admin/responses", label: "Ответы", icon: Inbox, exact: true },
  { to: "/admin/settings", label: "Telegram", icon: Send, exact: true },
];

export function AdminShell({ children }) {
  const { user, isLoadingAuth, logout } = useAuth();
  const navItems = user?.role === "superadmin" ? [...NAV, { to: "/platform", label: "Платформа", icon: ShieldCheck, exact: true }] : NAV;

  if (isLoadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-5 w-5 animate-spin text-primary/60" />
      </div>
    );
  }


  return (
    <div className="min-h-[100svh] bg-background lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-sidebar px-6 py-8 lg:flex">
        <div>
          <Link to="/" className="block">
            <span className="font-display text-2xl text-sidebar-foreground">À deux</span>
            <span className="mt-1 block text-[10px] uppercase tracking-widest-sm text-sidebar-foreground/45">
              рабочая область
            </span>
          </Link>
          <nav className="mt-10 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground/65 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                activeProps={{ className: "bg-sidebar-accent text-sidebar-foreground" }}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            to="/i/$slug"
            params={{ slug: "demo" }}
            target="_blank"
            className="mt-8 flex items-center gap-2 rounded-xl border border-sidebar-border px-3 py-2.5 text-xs text-sidebar-foreground/60 transition-colors hover:text-sidebar-foreground"
          >
            Демо-приглашение <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="space-y-3">
          <p className="truncate text-[11px] text-sidebar-foreground/45">{user?.email}</p>
          <button
            type="button"
            onClick={() => logout("/")}
            className="flex items-center gap-2 text-xs text-sidebar-foreground/60 transition-colors hover:text-sidebar-foreground"
          >
            <LogOut className="h-3.5 w-3.5" /> Выйти
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <div className="flex items-center justify-between gap-4 border-b border-primary/10 px-5 py-3.5 lg:hidden">
          <Link to="/admin" className="font-display text-xl text-primary">
            À deux
          </Link>
          <div className="flex items-center gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                aria-label={item.label}
                className="rounded-full border border-primary/15 p-2 text-primary/70"
                activeProps={{ className: "bg-primary text-primary-foreground border-primary" }}
              >
                <item.icon className="h-4 w-4" />
              </Link>
            ))}
            <button
              type="button"
              onClick={() => logout("/")}
              aria-label="Выйти"
              className="rounded-full border border-primary/15 p-2 text-primary/70"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        <main className="px-4 pb-[calc(4rem_+_env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pb-20 sm:pt-6 lg:px-12 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}