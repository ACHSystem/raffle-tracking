import { zodResolver } from '@hookform/resolvers/zod';
import {
  RAFFLE_STATUSES,
  createRaffleSchema,
  type CreateRaffleInput,
} from '@raffle-tracking/shared';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { FiLoader, FiPlus } from 'react-icons/fi';
import { toast } from 'sonner';
import type { z } from 'zod';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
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
import { getErrorMessage } from '@/lib/errors';
import { toDateInputValue } from '@/lib/format';
import { raffleStatusLabels } from './raffle-status';
import { useRafflesStore } from './raffles.store';

type RaffleFormValues = z.input<typeof createRaffleSchema>;

interface RaffleFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

function getDefaultValues(): RaffleFormValues {
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  return {
    name: '',
    description: '',
    ticketPrice: 10_000,
    drawDate: toDateInputValue(nextMonth),
    status: 'DRAFT',
  };
}

export function RaffleForm({ onSuccess, onCancel }: RaffleFormProps) {
  const addRaffle = useRafflesStore((state) => state.addRaffle);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RaffleFormValues, unknown, CreateRaffleInput>({
    resolver: zodResolver(createRaffleSchema),
    defaultValues: getDefaultValues(),
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);

    try {
      await addRaffle(values);
      toast.success('Rifa creada correctamente');
      reset(getDefaultValues());
      onSuccess();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <FieldGroup className="gap-4">
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="raffle-name">Nombre</FieldLabel>
          <Input
            id="raffle-name"
            placeholder="Rifa de fin de año"
            aria-invalid={Boolean(errors.name)}
            {...register('name')}
          />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor="raffle-description">Descripción</FieldLabel>
          <Textarea
            id="raffle-description"
            placeholder="Cuéntale a los participantes qué se van a ganar…"
            rows={3}
            aria-invalid={Boolean(errors.description)}
            {...register('description')}
          />
          <FieldDescription>Opcional, máximo 500 caracteres.</FieldDescription>
          <FieldError errors={[errors.description]} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.ticketPrice)}>
            <FieldLabel htmlFor="raffle-price">Precio por boleta (COP)</FieldLabel>
            <Controller
              control={control}
              name="ticketPrice"
              render={({ field, fieldState }) => (
                <>
                  <Input
                    id="raffle-price"
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    name={field.name}
                    ref={field.ref}
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      const value = event.target.valueAsNumber;
                      field.onChange(Number.isNaN(value) ? 0 : value);
                    }}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>Valor entero en pesos colombianos.</FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </>
              )}
            />
          </Field>

          <Field data-invalid={Boolean(errors.status)}>
            <FieldLabel htmlFor="raffle-status">Estado</FieldLabel>
            <Controller
              control={control}
              name="status"
              render={({ field, fieldState }) => (
                <>
                  <Select value={field.value ?? 'DRAFT'} onValueChange={field.onChange}>
                    <SelectTrigger
                      id="raffle-status"
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Selecciona un estado" />
                    </SelectTrigger>
                    <SelectContent>
                      {RAFFLE_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {raffleStatusLabels[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </>
              )}
            />
          </Field>
        </div>

        <Field data-invalid={Boolean(errors.drawDate)}>
          <FieldLabel htmlFor="raffle-draw-date">Fecha del sorteo</FieldLabel>
          <Input
            id="raffle-draw-date"
            type="date"
            aria-invalid={Boolean(errors.drawDate)}
            {...register('drawDate')}
          />
          <FieldError errors={[errors.drawDate]} />
        </Field>
      </FieldGroup>

      {serverError ? (
        <Alert variant="destructive">
          <AlertDescription>{serverError}</AlertDescription>
        </Alert>
      ) : null}

      <DialogFooter className="mt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <FiLoader className="animate-spin" /> : <FiPlus />}
          {isSubmitting ? 'Creando…' : 'Crear rifa'}
        </Button>
      </DialogFooter>
    </form>
  );
}
