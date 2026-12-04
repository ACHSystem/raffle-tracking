import { useEffect } from 'react';
import { FiLogOut } from 'react-icons/fi';
import { Link, Outlet, useNavigate } from 'react-router';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/features/auth/auth.store';
import { useProfileStore } from '@/features/profile/profile.store';
import { BottomNav } from './bottom-nav';

export function AppLayout() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const loadProfile = useProfileStore((state) => state.loadProfile);
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      void loadProfile();
    }
  }, [loadProfile, token]);

  const handleLogout = () => {
    logout();
    useProfileStore.getState().reset();
    toast.success('Sesión cerrada');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b border-brand-cream/10 bg-brand-wine text-brand-offwhite shadow-[0_10px_30px_-24px_rgba(74,21,33,0.9)]">
        <div className="mx-auto flex h-16 w-full max-w-md items-center justify-between gap-3 px-4">
          <Link to="/" aria-label="Ir al inicio">
            <img
              src="/logo_with_name.png"
              alt="MED COM"
              width={667}
              height={357}
              className="h-10 w-auto"
            />
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden text-right text-[10px] leading-tight text-brand-cream/60 sm:block">
              <span className="block font-semibold text-brand-cream/90">
                {user?.displayName ?? 'Administrador'}
              </span>
              <span>Vendedor registrado</span>
            </span>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Cerrar sesión"
                  className="size-11 text-brand-cream hover:bg-brand-cream/10 hover:text-brand-offwhite"
                >
                  <FiLogOut />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Volverás a la pantalla de acceso y tendrás que ingresar de nuevo.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="h-11">Cancelar</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" className="h-11" onClick={handleLogout}>
                    Cerrar sesión
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-md px-4 pt-5 pb-32">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
}
