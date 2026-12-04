import { zodResolver } from '@hookform/resolvers/zod';
import {
  updateProfileSchema,
  type Profile,
  type UpdateProfileInput,
} from '@raffle-tracking/shared';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { FiAlertCircle, FiCheckCircle, FiLoader, FiRefreshCw, FiUser } from 'react-icons/fi';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { CedulaField, PhoneField } from '@/features/tickets/person-fields';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { useProfileStore } from '@/features/profile/profile.store';

const roleLabels: Record<Profile['role'], string> = {
  ADMIN: 'Administrador',
  SELLER: 'Vendedor',
  CLIENT: 'Cliente',
};

function getInitials(profile: Profile): string {
  return `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();
}

export function ProfilePage() {
  const profile = useProfileStore((state) => state.profile);
  const isLoading = useProfileStore((state) => state.isLoading);
  const hasLoaded = useProfileStore((state) => state.hasLoaded);
  const error = useProfileStore((state) => state.error);
  const loadProfile = useProfileStore((state) => state.loadProfile);
  const saveProfile = useProfileStore((state) => state.saveProfile);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      identify: '',
      phone: '',
    },
  });

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!profile) {
      return;
    }

    reset({
      firstName: profile.firstName,
      lastName: profile.lastName,
      username: profile.username,
      identify: profile.identify,
      phone: profile.phone,
    });
  }, [profile, reset]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await saveProfile(values);

      reset({
        firstName: saved.firstName,
        lastName: saved.lastName,
        username: saved.username,
        identify: saved.identify,
        phone: saved.phone,
      });
      toast.success('Perfil actualizado correctamente');
    } catch (saveError) {
      toast.error(getErrorMessage(saveError));
    }
  });

  const displayName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : '';

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-[10px] font-bold tracking-[0.22em] text-brand-red uppercase">
          Tu cuenta
        </p>
        <h1 className="brand-heading mt-1 text-3xl text-brand-wine">Mi perfil</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Revisa y actualiza tus datos personales. Se usarán en los tickets que emitas.
        </p>
      </div>

      {error && !profile ? (
        <Alert variant="destructive">
          <FiAlertCircle />
          <AlertTitle>No pudimos cargar tu perfil</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => void loadProfile(true)}>
              <FiRefreshCw />
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {isLoading && !hasLoaded ? (
        <div className="ticket-surface ticket-notch flex items-center gap-4 p-5">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
      ) : null}

      {profile ? (
        <section
          className="ticket-surface ticket-notch p-5"
          aria-labelledby="profile-summary-title"
        >
          <div className="flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-wine text-xl font-bold text-brand-offwhite">
              {getInitials(profile)}
            </span>
            <div className="min-w-0">
              <h2 id="profile-summary-title" className="truncate text-lg font-bold text-brand-wine">
                {displayName}
              </h2>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                @{profile.username} · {roleLabels[profile.role]}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                <FiCheckCircle className="size-3" aria-hidden />
                {profile.isActive ? 'Cuenta activa' : 'Cuenta inactiva'}
              </span>
            </div>
          </div>

          <div className="ticket-dashed my-4" />

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Cédula
              </dt>
              <dd className="mt-0.5 font-medium text-brand-navy">{profile.identify}</dd>
            </div>
            <div>
              <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Teléfono
              </dt>
              <dd className="mt-0.5 font-medium text-brand-navy">{profile.phone}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Miembro desde
              </dt>
              <dd className="mt-0.5 font-medium text-brand-navy">
                {formatDateTime(profile.createdAt)}
              </dd>
            </div>
          </dl>
        </section>
      ) : null}

      {profile ? (
        <section aria-labelledby="profile-form-title">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-red text-brand-offwhite">
              <FiUser className="size-4" aria-hidden />
            </span>
            <div>
              <h2 id="profile-form-title" className="text-base font-bold text-brand-wine">
                Datos personales
              </h2>
              <p className="text-[10px] text-muted-foreground">
                El rol y el estado se administran desde el sistema.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} noValidate className="ticket-surface ticket-notch p-4">
            <FieldGroup className="gap-4">
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="profile-first-name">Nombre</FieldLabel>
                  <Input
                    id="profile-first-name"
                    className="h-11"
                    autoComplete="given-name"
                    aria-invalid={Boolean(errors.firstName)}
                    {...register('firstName')}
                  />
                  <FieldError errors={[errors.firstName]} />
                </Field>

                <Field>
                  <FieldLabel htmlFor="profile-last-name">Apellido</FieldLabel>
                  <Input
                    id="profile-last-name"
                    className="h-11"
                    autoComplete="family-name"
                    aria-invalid={Boolean(errors.lastName)}
                    {...register('lastName')}
                  />
                  <FieldError errors={[errors.lastName]} />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="profile-username">Usuario</FieldLabel>
                <Input
                  id="profile-username"
                  className="h-11"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.username)}
                  {...register('username')}
                />
                <FieldDescription>
                  Con este usuario iniciarás sesión la próxima vez.
                </FieldDescription>
                <FieldError errors={[errors.username]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="profile-identify">Cédula</FieldLabel>
                <Controller
                  control={control}
                  name="identify"
                  render={({ field, fieldState }) => (
                    <CedulaField
                      id="profile-identify"
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError errors={[errors.identify]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="profile-phone">Teléfono</FieldLabel>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field, fieldState }) => (
                    <PhoneField
                      id="profile-phone"
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError errors={[errors.phone]} />
              </Field>
            </FieldGroup>

            {error ? (
              <Alert variant="destructive" className="mt-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <Button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 h-11 w-full bg-brand-red text-brand-offwhite hover:bg-brand-red/90"
            >
              {isSubmitting ? <FiLoader className="animate-spin" /> : <FiCheckCircle />}
              {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
