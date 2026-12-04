import type { IconType } from 'react-icons';
import { FiGrid, FiHome, FiPlusSquare, FiShield, FiUser } from 'react-icons/fi';
import { NavLink } from 'react-router';
import { cn } from '@/lib/utils';
import { QrDialog } from './qr-dialog';

interface NavItemProps {
  to: string;
  label: string;
  icon: IconType;
  end?: boolean;
}

const navItems: NavItemProps[] = [
  { to: '/', label: 'Inicio', icon: FiHome, end: true },
  { to: '/verificacion', label: 'Verificar', icon: FiShield },
];

const secondaryItems: NavItemProps[] = [
  { to: '/tickets', label: 'Tickets', icon: FiPlusSquare },
  { to: '/perfil', label: 'Perfil', icon: FiUser },
];

function NavItem({ to, label, icon: Icon, end }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold tracking-wide transition-colors',
          isActive
            ? 'bg-brand-cream/10 text-brand-offwhite'
            : 'text-brand-cream/60 hover:bg-brand-cream/5 hover:text-brand-cream',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn('size-5', isActive ? 'text-brand-offwhite' : 'text-current')}
            aria-hidden
          />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

export function BottomNav() {
  return (
    <nav
      aria-label="Navegación principal"
      className="safe-bottom fixed bottom-0 left-1/2 z-50 w-full max-w-md -translate-x-1/2 border-t border-brand-cream/10 bg-brand-wine px-1 shadow-[0_-16px_40px_-24px_rgba(74,21,33,0.9)]"
    >
      <div className="grid grid-cols-5 items-end">
        {navItems.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}

        <div className="flex flex-col items-center justify-end">
          <QrDialog>
            <button
              type="button"
              aria-label="Mostrar QR para registrar un comprador"
              className="-mt-7 flex size-14 items-center justify-center rounded-full border-4 border-background bg-brand-red text-brand-offwhite shadow-lg transition-transform active:scale-95 focus-visible:ring-3 focus-visible:ring-brand-cream/60 focus-visible:outline-none"
            >
              <FiGrid className="size-6" aria-hidden />
            </button>
          </QrDialog>
          <span className="mt-0.5 pb-2 text-[10px] font-semibold tracking-wide text-brand-cream/70">
            QR
          </span>
        </div>

        {secondaryItems.map((item) => (
          <NavItem key={item.to} {...item} />
        ))}
      </div>
    </nav>
  );
}
