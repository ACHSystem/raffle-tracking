import { useState, type FormEvent } from 'react';
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiUser } from 'react-icons/fi';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/features/auth/auth.store';
import { getErrorMessage } from '@/lib/errors';

interface LoginLocationState {
  from?: string;
}

export function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const isLoggingIn = useAuthStore((state) => state.isLoggingIn);
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LoginLocationState | null)?.from ?? '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (token && user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    try {
      await login(username, password);
      toast.success('Bienvenido a MED COM');
      navigate(from, { replace: true });
    } catch (loginError) {
      setError(getErrorMessage(loginError));
    }
  };

  return (
    <div className="relative flex min-h-svh flex-col bg-brand-wine text-brand-offwhite">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(140,26,43,0.55),transparent_45%),radial-gradient(circle_at_80%_90%,rgba(240,229,213,0.12),transparent_40%)]"
      />

      <div className="relative flex flex-1 flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex flex-col items-center text-center">
            <img
              src="/logo_with_name.png"
              alt="MED COM"
              width={667}
              height={357}
              className="h-20 w-auto sm:h-24"
            />
            <h1 className="brand-heading mt-6 text-4xl text-brand-offwhite">Bienvenido</h1>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-brand-cream/70">
              Acceso administrativo para registrar, verificar y controlar los tickets de tus rifas.
            </p>
          </div>

          <div className="ticket-surface ticket-notch-wine p-5 sm:p-6">
            <div className="mb-5 text-center">
              <p className="brand-heading text-2xl text-brand-wine">MED COM</p>
              <p className="mt-1 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Control de tickets
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel htmlFor="login-username">Usuario</FieldLabel>
                  <div className="relative">
                    <FiUser
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      id="login-username"
                      name="username"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      className="h-11 pl-10"
                      placeholder="admin"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      aria-invalid={Boolean(error)}
                    />
                  </div>
                </Field>

                <Field>
                  <FieldLabel htmlFor="login-password">Contraseña</FieldLabel>
                  <div className="relative">
                    <FiLock
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="h-11 pr-12 pl-10"
                      placeholder="••••••"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      aria-invalid={Boolean(error)}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      className="absolute top-1/2 right-1 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-brand-wine/5 hover:text-brand-wine focus-visible:ring-3 focus-visible:ring-brand-red/30 focus-visible:outline-none"
                      onClick={() => setShowPassword((value) => !value)}
                    >
                      {showPassword ? <FiEyeOff aria-hidden /> : <FiEye aria-hidden />}
                    </button>
                  </div>
                </Field>
              </FieldGroup>

              {error ? (
                <Alert variant="destructive" className="mt-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : null}

              <Button
                type="submit"
                className="mt-5 h-11 w-full bg-brand-red text-brand-offwhite hover:bg-brand-red/90"
                disabled={isLoggingIn}
              >
                {isLoggingIn ? 'Entrando…' : 'Entrar'}
                <FiArrowRight />
              </Button>
            </form>

            <div className="mt-5 rounded-xl border border-dashed border-brand-wine/20 bg-brand-wine/5 p-3 text-center text-[11px] text-muted-foreground">
              Credenciales del seed:{' '}
              <span className="font-semibold text-brand-wine">admin / admin</span>
            </div>
          </div>

          <p className="mt-6 text-center text-[10px] font-semibold tracking-[0.2em] text-brand-cream/45 uppercase">
            MED COM · Sistema de rifas
          </p>
        </div>
      </div>
    </div>
  );
}
