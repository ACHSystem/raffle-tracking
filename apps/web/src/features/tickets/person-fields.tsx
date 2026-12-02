import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CEDULA_PREFIXES,
  PHONE_PREFIXES,
  formatCedulaDigits,
  formatCedulaValue,
  formatPhoneDigits,
  formatPhoneValue,
  onlyDigits,
  parseCedula,
  parsePhone,
  type CedulaPrefix,
  type PhonePrefix,
} from './person-format';

interface PersonFieldProps {
  id: string;
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  invalid?: boolean;
}

export function CedulaField({
  id,
  name,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
}: PersonFieldProps) {
  const { prefix, digits } = parseCedula(value);

  return (
    <div className="flex gap-2">
      <Select
        value={prefix}
        onValueChange={(next) => onChange?.(formatCedulaValue(next as CedulaPrefix, digits))}
        disabled={disabled}
      >
        <SelectTrigger
          className="h-11 w-[68px] shrink-0 px-2.5"
          aria-label="Tipo de cédula"
          aria-invalid={invalid}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CEDULA_PREFIXES.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        id={id}
        name={name}
        value={formatCedulaDigits(digits)}
        onChange={(event) => {
          const nextDigits = onlyDigits(event.target.value).slice(0, 8);
          onChange?.(formatCedulaValue(prefix, nextDigits));
        }}
        onBlur={onBlur}
        disabled={disabled}
        inputMode="numeric"
        pattern="[0-9.]*"
        maxLength={10}
        autoComplete="off"
        placeholder="12.345.678"
        className="h-11 flex-1"
        aria-invalid={invalid}
      />
    </div>
  );
}

export function PhoneField({
  id,
  name,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
}: PersonFieldProps) {
  const { prefix, digits } = parsePhone(value);

  return (
    <div className="flex gap-2">
      <Select
        value={prefix}
        onValueChange={(next) => onChange?.(formatPhoneValue(next as PhonePrefix, digits))}
        disabled={disabled}
      >
        <SelectTrigger
          className="h-11 w-[92px] shrink-0 px-2.5"
          aria-label="Código de teléfono"
          aria-invalid={invalid}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PHONE_PREFIXES.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        id={id}
        name={name}
        value={formatPhoneDigits(digits)}
        onChange={(event) => {
          let nextDigits = onlyDigits(event.target.value);

          if (nextDigits.startsWith(prefix)) {
            nextDigits = nextDigits.slice(prefix.length);
          }

          onChange?.(formatPhoneValue(prefix, nextDigits.slice(0, 7)));
        }}
        onBlur={onBlur}
        disabled={disabled}
        type="tel"
        inputMode="numeric"
        pattern="[0-9() ]*"
        maxLength={11}
        autoComplete="off"
        placeholder="(123) 4567"
        className="h-11 flex-1"
        aria-invalid={invalid}
      />
    </div>
  );
}
