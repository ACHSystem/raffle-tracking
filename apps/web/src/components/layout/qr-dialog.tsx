import { useMemo, useState, type ReactNode } from 'react';
import { FiCopy, FiExternalLink, FiGrid } from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fallbackSeller, useAuthStore } from '@/features/auth/auth.store';
import { buildRegistrationUrl } from '@/features/tickets/registration-url';
import { currencyLabels, paymentMethodLabels } from '@/features/tickets/ticket-status';
import {
  CURRENCIES,
  PAYMENT_METHODS,
  type Currency,
  type PaymentMethod,
} from '@/features/tickets/tickets.types';

interface QrDialogProps {
  children: ReactNode;
}

export function QrDialog({ children }: QrDialogProps) {
  const user = useAuthStore((state) => state.user);
  const seller = user?.seller ?? fallbackSeller;
  const [amount, setAmount] = useState('10');
  const [quantity, setQuantity] = useState('1');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PAGO_MOVIL');

  const registrationUrl = useMemo(
    () =>
      buildRegistrationUrl({
        seller,
        amount: Math.max(Number(amount) || 0, 0.01),
        currency,
        paymentMethod,
        quantity: Math.max(Math.floor(Number(quantity) || 1), 1),
      }),
    [amount, currency, paymentMethod, quantity, seller],
  );

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(registrationUrl);
      toast.success('Enlace copiado');
    } catch {
      toast.error('No pudimos copiar el enlace. Selecciónalo manualmente.');
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-brand-wine">
            <FiGrid aria-hidden />
            Registro por QR
          </DialogTitle>
          <DialogDescription>
            La persona escanea el código y solo completa nombre, cédula y teléfono. El resto de los
            datos se toma del vendedor registrado.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border border-dashed border-brand-red/30 bg-brand-cream p-4 text-center">
          <div className="mx-auto w-fit rounded-xl bg-white p-3 shadow-sm">
            <QRCodeSVG
              value={registrationUrl}
              size={200}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#1F2E4A"
              marginSize={1}
              aria-label="Código QR para registrar un comprador"
            />
          </div>
          <p className="mt-3 text-xs font-semibold tracking-[0.14em] text-brand-wine uppercase">
            Escanea para registrarte
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            {seller.name} · {seller.id}
          </p>
        </div>

        <FieldGroup className="gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="qr-amount">Monto del pago</FieldLabel>
              <Input
                id="qr-amount"
                type="number"
                min={0.01}
                step={0.01}
                inputMode="decimal"
                className="h-11"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="qr-currency">Moneda</FieldLabel>
              <Select value={currency} onValueChange={(value) => setCurrency(value as Currency)}>
                <SelectTrigger id="qr-currency" className="h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {currencyLabels[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field>
              <FieldLabel htmlFor="qr-method">Modalidad</FieldLabel>
              <Select
                value={paymentMethod}
                onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}
              >
                <SelectTrigger id="qr-method" className="h-11 w-full">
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
            </Field>

            <Field>
              <FieldLabel htmlFor="qr-quantity">Cantidad</FieldLabel>
              <Input
                id="qr-quantity"
                type="number"
                min={1}
                max={50}
                inputMode="numeric"
                className="h-11"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </Field>
          </div>

          <FieldDescription>
            Estos valores se mostrarán bloqueados en el formulario del comprador.
          </FieldDescription>
        </FieldGroup>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1"
            onClick={() => void copyLink()}
          >
            <FiCopy />
            Copiar enlace
          </Button>
          <Button
            asChild
            className="h-11 flex-1 bg-brand-red text-brand-offwhite hover:bg-brand-red/90"
          >
            <a href={registrationUrl} target="_blank" rel="noreferrer">
              <FiExternalLink />
              Abrir formulario
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
