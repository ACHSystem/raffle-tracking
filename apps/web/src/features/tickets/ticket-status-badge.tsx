import { FiCheckCircle, FiClock, FiXCircle } from 'react-icons/fi';
import { cn } from '@/lib/utils';
import { paymentStatusClasses, paymentStatusLabels } from './ticket-status';
import type { PaymentStatus } from './tickets.types';

const statusIcons = {
  PENDING: FiClock,
  VERIFIED: FiCheckCircle,
  REJECTED: FiXCircle,
} as const;

interface TicketStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export function TicketStatusBadge({ status, className }: TicketStatusBadgeProps) {
  const Icon = statusIcons[status];

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
        paymentStatusClasses[status],
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {paymentStatusLabels[status]}
    </span>
  );
}
