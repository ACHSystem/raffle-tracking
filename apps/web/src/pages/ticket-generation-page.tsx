import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import {
  FiAlertCircle,
  FiCalendar,
  FiCheckCircle,
  FiGrid,
  FiPrinter,
  FiRefreshCw,
  FiSave,
  FiShare2,
  FiTag,
  FiUser,
} from 'react-icons/fi';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fallbackSeller, useAuthStore } from '@/features/auth/auth.store';
import { useCurrentRaffleStore } from '@/features/raffles/raffles.store';
import { getErrorMessage } from '@/lib/errors';
import { formatDate, formatDateTime, formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CedulaField, PhoneField } from '@/features/tickets/person-fields';
import { shareTicketImages } from '@/features/tickets/ticket-share';
import { TicketPreview } from '@/features/tickets/ticket-preview';
import { paymentMethodLabels } from '@/features/tickets/ticket-status';
import {
  parseTicketNumbers,
  ticketFormSchema,
  type TicketFormValues,
} from '@/features/tickets/tickets.schema';
import { useTicketsStore } from '@/features/tickets/tickets.store';
import {
  CURRENCIES,
  PAYMENT_METHODS,
  type Currency,
  type PaymentMethod,
  type Person,
  type RegistrationRequest,
} from '@/features/tickets/tickets.types';

function getDefaultValues(seller: Person): TicketFormValues {
  return {
    buyerName: '',
    buyerId: '',
    buyerPhone: '',
    sellerName: seller.name,
    sellerId: seller.id,
    sellerPhone: seller.phone,
    quantity: 1,
    ticketNumbers: '',
    amount: 10,
    currency: 'USD',
    paymentMethod: 'PAGO_MOVIL',
  };
}

export function TicketGenerationPage() {
  const user = useAuthStore((state) => state.user);
  const seller = user?.seller ?? fallbackSeller;
  const raffle = useCurrentRaffleStore((state) => state.raffle);
  const isRaffleLoading = useCurrentRaffleStore((state) => state.isLoading);
  const hasRaffleLoaded = useCurrentRaffleStore((state) => state.hasLoaded);
  const raffleError = useCurrentRaffleStore((state) => state.error);
  const loadCurrentRaffle = useCurrentRaffleStore((state) => state.loadCurrentRaffle);
  const tickets = useTicketsStore((state) => state.tickets);
  const requests = useTicketsStore((state) => state.requests);
  const addTicket = useTicketsStore((state) => state.addTicket);
  const markRequestConverted = useTicketsStore((state) => state.markRequestConverted);
  const formRef = useRef<HTMLElement>(null);
  const shareRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: getDefaultValues(seller),
  });

  const values = useWatch({ control });
  const previewNumbers = parseTicketNumbers(values.ticketNumbers ?? '');
  const previewAmount = Number.isFinite(values.amount) ? (values.amount ?? 0) : 0;
  const previewTickets = previewNumbers.length > 0 ? previewNumbers : [''];
  const pendingRequests = requests.filter((request) => request.status === 'PENDING');

  useEffect(() => {
    void loadCurrentRaffle();
  }, [loadCurrentRaffle]);

  const completeRequest = (request: RegistrationRequest) => {
    setSelectedRequestId(request.id);
    setValue('buyerName', request.buyer.name, { shouldValidate: true });
    setValue('buyerId', request.buyer.id, { shouldValidate: true });
    setValue('buyerPhone', request.buyer.phone, { shouldValidate: true });
    setValue('sellerName', request.seller.name, { shouldValidate: true });
    setValue('sellerId', request.seller.id, { shouldValidate: true });
    setValue('sellerPhone', request.seller.phone, { shouldValidate: true });
    setValue('quantity', request.quantity, { shouldValidate: true });
    setValue('ticketNumbers', '', { shouldValidate: false });
    setValue('amount', request.amount, { shouldValidate: true });
    setValue('currency', request.currency, { shouldValidate: true });
    setValue('paymentMethod', request.paymentMethod, { shouldValidate: true });

    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onSubmit = handleSubmit((formValues) => {
    if (!raffle) {
      toast.error('No hay una rifa activa. No se puede registrar la venta.');
      return;
    }

    const ticketNumbers = parseTicketNumbers(formValues.ticketNumbers);

    addTicket({
      raffleId: raffle.id,
      ticketNumbers,
      buyer: {
        name: formValues.buyerName.trim(),
        id: formValues.buyerId.trim(),
        phone: formValues.buyerPhone.trim(),
      },
      seller: {
        name: formValues.sellerName.trim(),
        id: formValues.sellerId.trim(),
        phone: formValues.sellerPhone.trim(),
      },
      quantity: formValues.quantity,
      amount: formValues.amount,
      currency: formValues.currency,
      paymentMethod: formValues.paymentMethod,
      origin: selectedRequestId ? 'QR' : 'MANUAL',
    });

    if (selectedRequestId) {
      markRequestConverted(selectedRequestId);
    }

    toast.success(`Ticket ${ticketNumbers[0]} generado`);
    reset(getDefaultValues(seller));
    setSelectedRequestId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const handleShare = async () => {
    if (previewNumbers.length === 0) {
      toast.error('Agrega al menos un número de ticket para compartir.');
      return;
    }

    const nodes = shareRefs.current
      .slice(0, previewTickets.length)
      .filter((node): node is HTMLDivElement => Boolean(node?.isConnected));

    if (nodes.length === 0) {
      toast.error('No pudimos preparar la imagen del ticket.');
      return;
    }

    setIsSharing(true);

    try {
      const result = await shareTicketImages(nodes, {
        title:
          previewNumbers.length > 1
            ? `Tickets ${previewNumbers.join(', ')}`
            : `Ticket ${previewNumbers[0]}`,
        text: raffle ? `${raffle.name} · Sorteo: ${formatDate(raffle.drawDate)}` : undefined,
        filePrefix: previewNumbers[0],
      });

      if (result === 'downloaded') {
        toast.success('Imagen del ticket descargada');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }

      toast.error(getErrorMessage(error));
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-[10px] font-bold tracking-[0.22em] text-brand-red uppercase">Emisión</p>
        <h1 className="brand-heading mt-1 text-3xl text-brand-wine">Generar ticket</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Completa los datos de la venta. El ticket se guarda como pendiente de verificación.
        </p>
      </div>

      <section aria-label="Rifa en curso">
        {raffle ? (
          <div className="flex items-start gap-3 rounded-2xl border border-brand-wine/10 bg-brand-wine p-4 text-brand-offwhite">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-cream/10 text-brand-cream">
              <FiTag className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-bold tracking-[0.18em] text-brand-cream/60 uppercase">
                Rifa en curso
              </p>
              <p className="mt-0.5 truncate text-sm font-bold">{raffle.name}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] text-brand-cream/60">
                <FiCalendar className="size-3" aria-hidden />
                Sorteo: {formatDate(raffle.drawDate)}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-brand-cream/10 px-2.5 py-1 text-[9px] font-bold text-brand-cream">
              Única
            </span>
          </div>
        ) : isRaffleLoading && !hasRaffleLoaded ? (
          <div className="rounded-2xl border border-brand-wine/10 bg-card p-4 text-xs text-muted-foreground">
            Cargando la rifa en curso…
          </div>
        ) : (
          <Alert variant="destructive">
            <FiAlertCircle />
            <AlertTitle>No hay una rifa activa</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-3">
              <span>{raffleError ?? 'Activa la rifa para poder registrar ventas.'}</span>
              <Button variant="outline" size="sm" onClick={() => void loadCurrentRaffle(true)}>
                <FiRefreshCw />
                Reintentar
              </Button>
            </AlertDescription>
          </Alert>
        )}
      </section>

      {pendingRequests.length > 0 ? (
        <section className="no-print flex flex-col gap-3" aria-labelledby="qr-requests-title">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p
                id="qr-requests-title"
                className="text-xs font-bold tracking-[0.14em] text-brand-wine uppercase"
              >
                Solicitudes del QR
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Personas que ya completaron sus datos.
              </p>
            </div>
            <span className="rounded-full bg-brand-red/10 px-2.5 py-1 text-[10px] font-bold text-brand-red">
              {pendingRequests.length}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {pendingRequests.map((request) => (
              <article
                key={request.id}
                className={cn(
                  'rounded-2xl border p-3.5 transition-colors',
                  selectedRequestId === request.id
                    ? 'border-brand-red bg-brand-red/10'
                    : 'border-brand-wine/10 bg-card',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-brand-navy">
                      {request.buyer.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {request.buyer.id} · {request.buyer.phone}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {request.folio} · {formatDateTime(request.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 text-right">
                    <span className="font-ticket block text-sm font-bold text-brand-wine">
                      {formatMoney(request.amount, request.currency)}
                    </span>
                    <span className="block text-[10px] text-muted-foreground">
                      {request.quantity} ticket{request.quantity === 1 ? '' : 's'}
                    </span>
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="truncate text-[10px] text-muted-foreground">
                    Vendedor: {request.seller.name}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    className="h-11 bg-brand-wine text-brand-offwhite hover:bg-brand-wine/90"
                    onClick={() => completeRequest(request)}
                  >
                    Completar
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section ref={formRef} className="no-print scroll-mt-24" aria-labelledby="ticket-form-title">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-wine text-brand-offwhite">
            <FiUser className="size-4" aria-hidden />
          </span>
          <div>
            <h2 id="ticket-form-title" className="text-base font-bold text-brand-wine">
              Datos de la venta
            </h2>
            <p className="text-[10px] text-muted-foreground">
              Los campos del vendedor vienen precargados.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="ticket-surface ticket-notch p-4">
          <FieldGroup className="gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Field className="col-span-2">
                <FieldLabel htmlFor="buyer-name">Nombre completo</FieldLabel>
                <Input
                  id="buyer-name"
                  className="h-11"
                  placeholder="Nombre del comprador"
                  aria-invalid={Boolean(errors.buyerName)}
                  {...register('buyerName')}
                />
                <FieldError errors={[errors.buyerName]} />
              </Field>

              <Field className="col-span-2">
                <FieldLabel htmlFor="buyer-id">Cédula</FieldLabel>
                <Controller
                  control={control}
                  name="buyerId"
                  render={({ field, fieldState }) => (
                    <CedulaField
                      id="buyer-id"
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError errors={[errors.buyerId]} />
              </Field>

              <Field className="col-span-2">
                <FieldLabel htmlFor="buyer-phone">Teléfono</FieldLabel>
                <Controller
                  control={control}
                  name="buyerPhone"
                  render={({ field, fieldState }) => (
                    <PhoneField
                      id="buyer-phone"
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError errors={[errors.buyerPhone]} />
              </Field>
            </div>

            <div className="ticket-dashed" />

            <div className="grid grid-cols-2 gap-3">
              <Field className="col-span-2">
                <FieldLabel htmlFor="seller-name">Vendedor</FieldLabel>
                <Input
                  id="seller-name"
                  className="h-11"
                  aria-invalid={Boolean(errors.sellerName)}
                  {...register('sellerName')}
                />
                <FieldError errors={[errors.sellerName]} />
              </Field>

              <Field className="col-span-2">
                <FieldLabel htmlFor="seller-id">Cédula vendedor</FieldLabel>
                <Controller
                  control={control}
                  name="sellerId"
                  render={({ field, fieldState }) => (
                    <CedulaField
                      id="seller-id"
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError errors={[errors.sellerId]} />
              </Field>

              <Field className="col-span-2">
                <FieldLabel htmlFor="seller-phone">Teléfono vendedor</FieldLabel>
                <Controller
                  control={control}
                  name="sellerPhone"
                  render={({ field, fieldState }) => (
                    <PhoneField
                      id="seller-phone"
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError errors={[errors.sellerPhone]} />
              </Field>
            </div>

            <div className="ticket-dashed" />

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="amount">Monto</FieldLabel>
                <Input
                  id="amount"
                  type="number"
                  min={0.01}
                  step={0.01}
                  inputMode="decimal"
                  className="h-11"
                  aria-invalid={Boolean(errors.amount)}
                  {...register('amount', { valueAsNumber: true })}
                />
                <FieldError errors={[errors.amount]} />
              </Field>

              <Field>
                <FieldLabel htmlFor="currency">Moneda</FieldLabel>
                <Controller
                  control={control}
                  name="currency"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => field.onChange(value as Currency)}
                    >
                      <SelectTrigger id="currency" className="h-11 w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCIES.map((currency) => (
                          <SelectItem key={currency} value={currency}>
                            {currency}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="payment-method">Modalidad</FieldLabel>
                <Controller
                  control={control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => field.onChange(value as PaymentMethod)}
                    >
                      <SelectTrigger id="payment-method" className="h-11 w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_METHODS.map((method) => (
                          <SelectItem key={method} value={method}>
                            {paymentMethodLabels[method]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="quantity">Cantidad</FieldLabel>
                <Input
                  id="quantity"
                  type="number"
                  min={1}
                  max={50}
                  inputMode="numeric"
                  className="h-11"
                  aria-invalid={Boolean(errors.quantity)}
                  {...register('quantity', { valueAsNumber: true })}
                />
                <FieldError errors={[errors.quantity]} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="ticket-numbers">Números de ticket</FieldLabel>
              <Textarea
                id="ticket-numbers"
                rows={2}
                className="min-h-20"
                placeholder="MED-000134, MED-000135"
                aria-invalid={Boolean(errors.ticketNumbers)}
                {...register('ticketNumbers')}
              />
              <FieldDescription>
                Sepáralos con coma. Deben coincidir con la cantidad indicada.
              </FieldDescription>
              <FieldError errors={[errors.ticketNumbers]} />
            </Field>
          </FieldGroup>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => {
                reset(getDefaultValues(seller));
                setSelectedRequestId(null);
              }}
            >
              Limpiar
            </Button>
            <Button
              type="submit"
              disabled={!raffle}
              className="h-11 bg-brand-red text-brand-offwhite hover:bg-brand-red/90"
            >
              <FiSave />
              Guardar ticket
            </Button>
          </div>
        </form>
      </section>

      <section aria-labelledby="ticket-preview-title">
        <div className="mb-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-red text-brand-offwhite">
              <FiCheckCircle className="size-4" aria-hidden />
            </span>
            <div>
              <h2 id="ticket-preview-title" className="text-base font-bold text-brand-wine">
                Vista previa
              </h2>
              <p className="text-[10px] text-muted-foreground">
                Comparte el boleto o imprímelo para entregarlo.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => void handleShare()}
              disabled={isSharing || previewNumbers.length === 0}
            >
              <FiShare2 />
              {isSharing ? 'Generando…' : 'Compartir'}
            </Button>
            <Button type="button" variant="outline" className="h-11" onClick={() => window.print()}>
              <FiPrinter />
              Imprimir
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {previewTickets.map((number, index) => (
            <div
              key={number || 'placeholder'}
              ref={(node) => {
                shareRefs.current[index] = node;
              }}
            >
              <TicketPreview
                raffleName={raffle?.name}
                drawDate={raffle?.drawDate}
                ticketNumber={number}
                buyerName={values.buyerName ?? ''}
                buyerPhone={values.buyerPhone ?? ''}
                sellerName={values.sellerName ?? ''}
                sellerId={values.sellerId ?? ''}
                amount={previewAmount}
                currency={values.currency ?? 'USD'}
                paymentMethod={values.paymentMethod ?? 'PAGO_MOVIL'}
              />
            </div>
          ))}
        </div>
      </section>

      <div className="no-print flex items-start gap-2 rounded-2xl border border-brand-wine/10 bg-card p-3 text-[11px] leading-relaxed text-muted-foreground">
        <FiGrid className="mt-0.5 size-4 shrink-0 text-brand-red" aria-hidden />
        <p>
          Los tickets generados quedan en estado pendiente. Puedes verificarlos desde el módulo
          “Verificar”.
        </p>
      </div>

      <p className="text-center text-[10px] text-muted-foreground">
        {tickets.length} {tickets.length === 1 ? 'ticket registrado' : 'tickets registrados'} en
        este navegador.
      </p>
    </div>
  );
}
