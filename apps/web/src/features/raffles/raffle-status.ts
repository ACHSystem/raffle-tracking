import type { RaffleStatus } from '@raffle-tracking/shared';

export const raffleStatusLabels: Record<RaffleStatus, string> = {
  DRAFT: 'Borrador',
  ACTIVE: 'Activa',
  FINISHED: 'Finalizada',
};

export const raffleStatusClasses: Record<RaffleStatus, string> = {
  DRAFT: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  ACTIVE: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  FINISHED: 'border-border bg-muted text-muted-foreground',
};
