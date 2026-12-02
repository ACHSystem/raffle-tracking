import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiCheckCircle, FiCreditCard, FiSmartphone, FiUser } from 'react-icons/fi';
import { useSearchParams } from 'react-router';
import { BrandMark } from '@/components/layout/brand-mark';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { demoUser, useAuthStore } from '@/features/auth/auth.store';
import { formatMoney } from '@/lib/format';
import { readSaleContext } from '@/features/tickets/registration-url';
import { paymentMethodLabels } from '@/features/tickets/ticket-status';
import {
  registrationFormSchema,
  type RegistrationFormValues,
} from '@/features/tickets/tickets.schema';
import { useTicketsStore } from '@/features/tickets/tickets.store';
import type { RegistrationRequest } from '@/features/tickets/tickets.types';

export function PublicRegistrationPage() {
  const [searchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const fallbackSeller = user?.seller ?? demoUser.seller;
  const sale = useMemo(
    () => readSaleContext(searchParams, fallbackSeller),
    [fallbackSeller, searchParams],
  );
  const addRequest = useTicketsStore((state) => state.addRequest);
  const [created, setCreated] = useState<RegistrationRequest | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: { name: '', id: '', phone: '' },
  });

  const onSubmit = handleSubmit((values) => {
    const request = addRequest({
      buyer: {
        name: values.name.trim(),
        id: values.id.trim(),
        phone: values.phone.trim(),
      },
      seller: sale.seller,
      quantity: sale.quantity,
      amount: sale.amount,
      currency: sale.currency,
      paymentMethod: sale.paymentMethod,
    });

    setCreated(request);
    reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  return (
    <div className="relative min-h-svh bg-brand-wine text-brand-offwhite">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(140,26,43,0.55),transparent_45%),radial-gradient(circle_at_90%_100%,rgba(240,229,213,0.12),transparent_40%)]"
      />

      <div className="relative mx-auto flex min-h-svh w-full max-w-md flex-col px-5 py-8">
        <header className="flex flex-col items-center gap-4 text-center">
          <BrandMark />
          <div>
            <p className="text-[10px] font-bold tracking-[0.24em] text-brand-cream/55 uppercase">
              Registro de comprador
            </p>
            <h1 className="brand-heading mt-1 text-3xl text-brand-offwhite">Tus datos</h1>
          </div>
        </header>

        {created ? (
          <div className="ticket-surface ticket-notch-wine mt-6 p-6 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-wine/10 text-brand-wine">
              <FiCheckCircle className="size-7" aria-hidden />
            </span>
            <h2 className="brand-heading mt-4 text-2xl text-brand-wine">Registro enviado</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {created.buyer.name}, tus datos fueron recibidos. El vendedor completará tu ticket.
            </p>

            <div className="mt-5 rounded-xl border border-dashed border-brand-wine/20 bg-brand-wine/5 p-4 text-left">
              <p className="text-[9px] font-bold tracking-[0.2em] text-muted-foreground uppercase">
                Folio de solicitud
              </p>
              <p className="font-ticket mt-1 text-xl font-bold text-brand-wine">{created.folio}</p>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-left">
                <div className="col-span-2">
                  <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                    Vendedor
                  </dt>
                  <dd className="mt-0.5 text-xs text-brand-navy">{created.seller.name}</dd>
                </div>
                <div>
                  <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                    Monto
                  </dt>
                  <dd className="font-ticket mt-0.5 text-sm font-bold text-brand-wine">
                    {formatMoney(created.amount, created.currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                    Tickets
                  </dt>
                  <dd className="mt-0.5 text-xs text-brand-navy">{created.quantity}</dd>
                </div>
              </dl>
            </div>

            <Button
              type="button"
              className="mt-5 h-11 w-full bg-brand-wine text-brand-offwhite hover:bg-brand-wine/90"
              onClick={() => setCreated(null)}
            >
              Registrar otra persona
            </Button>
          </div>
        ) : (
          <>
            <section className="ticket-surface ticket-notch-wine mt-6 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-brand-red uppercase">
                    Venta asignada
                  </p>
                  <p className="mt-1 text-sm font-semibold text-brand-navy">{sale.seller.name}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {sale.seller.id} · {sale.seller.phone}
                  </p>
                </div>
                <span className="rounded-full bg-brand-wine px-3 py-1 text-[10px] font-bold text-brand-offwhite">
                  {sale.quantity} ticket{sale.quantity === 1 ? '' : 's'}
                </span>
              </div>

              <div className="ticket-dashed my-3" />

              <dl className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                    Monto
                  </dt>
                  <dd className="font-ticket mt-0.5 text-lg font-bold text-brand-wine">
                    {formatMoney(sale.amount, sale.currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                    Modalidad
                  </dt>
                  <dd className="mt-0.5 text-xs text-brand-navy">
                    {paymentMethodLabels[sale.paymentMethod]}
                  </dd>
                </div>
              </dl>
            </section>

            <form
              onSubmit={onSubmit}
              noValidate
              className="ticket-surface ticket-notch-wine mt-4 p-5"
            >
              <div className="mb-4">
                <p className="brand-heading text-xl text-brand-wine">Completa tus datos</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Solo necesitamos tres datos para preparar tu ticket.
                </p>
              </div>

              <FieldGroup className="gap-4">
                <Field>
                  <FieldLabel htmlFor="registration-name">Nombre completo</FieldLabel>
                  <div className="relative">
                    <FiUser
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      id="registration-name"
                      autoComplete="name"
                      className="h-11 pl-10"
                      placeholder="Nombre y apellido"
                      aria-invalid={Boolean(errors.name)}
                      {...register('name')}
                    />
                  </div>
                  <FieldError errors={[errors.name]} />
                </Field>

                <Field>
                  <FieldLabel htmlFor="registration-id">Cédula</FieldLabel>
                  <div className="relative">
                    <FiCreditCard
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      id="registration-id"
                      inputMode="numeric"
                      className="h-11 pl-10"
                      placeholder="V-00.000.000"
                      aria-invalid={Boolean(errors.id)}
                      {...register('id')}
                    />
                  </div>
                  <FieldError errors={[errors.id]} />
                </Field>

                <Field>
                  <FieldLabel htmlFor="registration-phone">Teléfono</FieldLabel>
                  <div className="relative">
                    <FiSmartphone
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      id="registration-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      className="h-11 pl-10"
                      placeholder="0414-0000000"
                      aria-invalid={Boolean(errors.phone)}
                      {...register('phone')}
                    />
                  </div>
                  <FieldError errors={[errors.phone]} />
                </Field>

                <FieldDescription>
                  Tus datos se usan únicamente para preparar el ticket de la rifa.
                </FieldDescription>
              </FieldGroup>

              <Button
                type="submit"
                className="mt-5 h-11 w-full bg-brand-red text-brand-offwhite hover:bg-brand-red/90"
              >
                Enviar registro
              </Button>
            </form>
          </>
        )}

        <p className="mt-auto pt-8 text-center text-[10px] font-semibold tracking-[0.2em] text-brand-cream/45 uppercase">
          MED COM · Sistema de rifas
        </p>
      </div>
    </div>
  );
}
