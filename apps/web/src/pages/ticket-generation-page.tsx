import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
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
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fallbackSeller, useAuthStore } from '@/features/auth/auth.store';
import { useCurrentRaffleStore } from '@/features/raffles/raffles.store';
import { getErrorMessage } from '@/lib/errors';
import { formatDate, formatDateTime, formatMoney } from '@/lib/format';
import { cn } from '@/lib/utils';
import { CedulaField, PhoneField } from '@/features/tickets/person-fields';
import { generateTicketNumbers } from '@/features/tickets/tickets.api';
import { shareTicketImages } from '@/features/tickets/ticket-share';
import { TicketPreview } from '@/features/tickets/ticket-preview';
import { paymentMethodLabels } from '@/features/tickets/ticket-status';
import { ticketFormSchema, type TicketFormValues } from '@/features/tickets/tickets.schema';
import { useTicketsStore } from '@/features/tickets/tickets.store';
import {
  CURRENCIES,
  PAYMENT_METHODS,
  type Currency,
  type PaymentMethod,
  type RegistrationRequest,
} from '@/features/tickets/tickets.types';

interface IssuedTicket {
  numbers: string[];
  raffleName: string;
  drawDate: string;
  buyerName: string;
  buyerPhone: string;
  sellerName: string;
  sellerId: string;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

function getDefaultValues(): TicketFormValues {
  return {
    buyerName: '',
    buyerId: '',
    buyerPhone: '',
    quantity: '1',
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
  const previewRef = useRef<HTMLElement>(null);
  const shareRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [issuedTicket, setIssuedTicket] = useState<IssuedTicket | null>(null);
  const [isSaving, setIsSaving] = useState(false);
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
    defaultValues: getDefaultValues(),
  });

  const pendingRequests = requests.filter((request) => request.status === 'PENDING');

  useEffect(() => {
    void loadCurrentRaffle();
  }, [loadCurrentRaffle]);

  const completeRequest = (request: RegistrationRequest) => {
    setSelectedRequestId(request.id);
    setValue('buyerName', request.buyer.name, { shouldValidate: true });
    setValue('buyerId', request.buyer.id, { shouldValidate: true });
    setValue('buyerPhone', request.buyer.phone, { shouldValidate: true });
    setValue('quantity', String(request.quantity), { shouldValidate: true });
    setValue('amount', request.amount, { shouldValidate: true });
    setValue('currency', request.currency, { shouldValidate: true });
    setValue('paymentMethod', request.paymentMethod, { shouldValidate: true });

    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const onSubmit = handleSubmit(async (formValues) => {
    if (!raffle) {
      toast.error('No hay una rifa activa. No se puede registrar la venta.');
      return;
    }

    setIsSaving(true);

    try {
      const numbers = await generateTicketNumbers(raffle.id, Number(formValues.quantity));
      const issued: IssuedTicket = {
        numbers,
        raffleName: raffle.name,
        drawDate: raffle.drawDate,
        buyerName: formValues.buyerName.trim(),
        buyerPhone: formValues.buyerPhone.trim(),
        sellerName: seller.name,
        sellerId: seller.id,
        amount: formValues.amount,
        currency: formValues.currency,
        paymentMethod: formValues.paymentMethod,
        createdAt: new Date().toISOString(),
      };

      addTicket({
        raffleId: raffle.id,
        ticketNumbers: numbers,
        buyer: {
          name: issued.buyerName,
          id: formValues.buyerId.trim(),
          phone: issued.buyerPhone,
        },
        seller: {
          name: seller.name,
          id: seller.id,
          phone: seller.phone,
        },
        quantity: numbers.length,
        amount: issued.amount,
        currency: issued.currency,
        paymentMethod: issued.paymentMethod,
        origin: selectedRequestId ? 'QR' : 'MANUAL',
      });

      if (selectedRequestId) {
        markRequestConverted(selectedRequestId);
      }

      setIssuedTicket(issued);
      toast.success(
        numbers.length === 1
          ? `Ticket ${numbers[0]} generado`
          : `${numbers.length} tickets generados`,
      );
      reset(getDefaultValues());
      setSelectedRequestId(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  });

  useEffect(() => {
    if (issuedTicket) {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [issuedTicket]);

  const handleShare = async () => {
    if (!issuedTicket) {
      toast.error('Genera un ticket antes de compartirlo.');
      return;
    }

    const nodes = shareRefs.current
      .slice(0, issuedTicket.numbers.length)
      .filter((node): node is HTMLDivElement => Boolean(node?.isConnected));

    if (nodes.length === 0) {
      toast.error('No pudimos preparar la imagen del ticket.');
      return;
    }

    setIsSharing(true);

    try {
      const result = await shareTicketImages(nodes, {
        title:
          issuedTicket.numbers.length > 1
            ? `Tickets ${issuedTicket.numbers.join(', ')}`
            : `Ticket ${issuedTicket.numbers[0]}`,
        text: `${issuedTicket.raffleName} · ${issuedTicket.buyerName}`,
        filePrefix: issuedTicket.numbers[0],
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
          Completa los datos de la venta. El sistema asignará los números de ticket al guardar.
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
                    Registrado por: {request.seller.name}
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
            <p className="text-[10px] text-muted-foreground">El vendedor se toma de tu sesión.</p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="ticket-surface ticket-notch p-4">
          <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-brand-wine/10 bg-brand-cream/60 px-3 py-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-wine text-brand-offwhite">
              <FiUser className="size-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Vendiendo como
              </p>
              <p className="truncate text-sm font-semibold text-brand-navy">
                {seller.name}
                <span className="font-normal text-muted-foreground"> · {seller.id}</span>
              </p>
            </div>
          </div>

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
                <Controller
                  control={control}
                  name="quantity"
                  render={({ field, fieldState }) => (
                    <Input
                      id="quantity"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={2}
                      pattern="[0-9]*"
                      className="h-11"
                      placeholder="1"
                      value={field.value}
                      onChange={(event) => field.onChange(event.target.value.replace(/\D/g, ''))}
                      onBlur={field.onBlur}
                      aria-invalid={fieldState.invalid}
                    />
                  )}
                />
                <FieldError errors={[errors.quantity]} />
              </Field>
            </div>
          </FieldGroup>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => {
                reset(getDefaultValues());
                setSelectedRequestId(null);
              }}
            >
              Limpiar
            </Button>
            <Button
              type="submit"
              disabled={!raffle || isSaving}
              className="h-11 bg-brand-red text-brand-offwhite hover:bg-brand-red/90"
            >
              <FiSave />
              {isSaving ? 'Generando…' : 'Guardar ticket'}
            </Button>
          </div>
        </form>
      </section>

      <section ref={previewRef} className="scroll-mt-24" aria-labelledby="ticket-preview-title">
        <div className="mb-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-red text-brand-offwhite">
              <FiCheckCircle className="size-4" aria-hidden />
            </span>
            <div>
              <h2 id="ticket-preview-title" className="text-base font-bold text-brand-wine">
                {issuedTicket ? 'Ticket emitido' : 'Ticket de la venta'}
              </h2>
              <p className="text-[10px] text-muted-foreground">
                {issuedTicket
                  ? 'Comparte el boleto o imprímelo para entregarlo.'
                  : 'El número se asigna automáticamente al guardar.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => void handleShare()}
              disabled={!issuedTicket || isSharing}
            >
              <FiShare2 />
              {isSharing ? 'Generando…' : 'Compartir'}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11"
              onClick={() => window.print()}
              disabled={!issuedTicket}
            >
              <FiPrinter />
              Imprimir
            </Button>
          </div>
        </div>

        {issuedTicket ? (
          <div className="flex flex-col gap-4">
            {issuedTicket.numbers.map((number, index) => (
              <div
                key={number}
                ref={(node) => {
                  shareRefs.current[index] = node;
                }}
              >
                <TicketPreview
                  raffleName={issuedTicket.raffleName}
                  drawDate={issuedTicket.drawDate}
                  ticketNumber={number}
                  buyerName={issuedTicket.buyerName}
                  buyerPhone={issuedTicket.buyerPhone}
                  sellerName={issuedTicket.sellerName}
                  sellerId={issuedTicket.sellerId}
                  amount={issuedTicket.amount}
                  currency={issuedTicket.currency}
                  paymentMethod={issuedTicket.paymentMethod}
                  issueDate={issuedTicket.createdAt}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-brand-wine/20 bg-card/60 px-5 py-8 text-center">
            <p className="text-sm font-semibold text-brand-navy">Aún no hay ticket emitido</p>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Completa la venta y pulsa “Guardar ticket”. El sistema asignará el número
              automáticamente.
            </p>
          </div>
        )}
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
