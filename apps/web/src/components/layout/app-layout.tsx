import type { IconType } from 'react-icons';
import { FiGift, FiHome, FiTag } from 'react-icons/fi';
import { Link, NavLink, Outlet } from 'react-router';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: IconType;
  end?: boolean;
}

const navItems: NavItem[] = [
  { to: '/', label: 'Inicio', icon: FiHome, end: true },
  { to: '/rifas', label: 'Rifas', icon: FiTag },
];

export function AppLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <FiGift className="size-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm font-semibold">Raffle Tracking</span>
              <span className="mt-1 text-[11px] text-muted-foreground">Rifas bajo control</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )
                }
              >
                <Icon className="size-4" />
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:py-10">
        <Outlet />
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>Raffle Tracking · Monorepo con Turborepo</span>
          <span>React + NestJS + Prisma + Neon</span>
        </div>
      </footer>

      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
