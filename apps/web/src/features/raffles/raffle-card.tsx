import type { Raffle } from '@raffle-tracking/shared';
import { useState } from 'react';
import { FiCalendar, FiLoader, FiTag, FiTrash2 } from 'react-icons/fi';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getErrorMessage } from '@/lib/errors';
import { formatCurrency, formatDate, formatShortDate } from '@/lib/format';
import { raffleStatusClasses, raffleStatusLabels } from './raffle-status';
import { useRafflesStore } from './raffles.store';

interface RaffleCardProps {
  raffle: Raffle;
}

export function RaffleCard({ raffle }: RaffleCardProps) {
  const removeRaffle = useRafflesStore((state) => state.removeRaffle);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await removeRaffle(raffle.id);
      toast.success('Rifa eliminada');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-lg">{raffle.name}</CardTitle>
            <CardDescription className="line-clamp-2 min-h-10">
              {raffle.description || 'Sin descripción'}
            </CardDescription>
          </div>
          <Badge variant="outline" className={raffleStatusClasses[raffle.status]}>
            {raffleStatusLabels[raffle.status]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex items-center gap-2 text-sm">
          <FiTag className="size-4 text-muted-foreground" />
          <span className="font-medium">{formatCurrency(raffle.ticketPrice)}</span>
          <span className="text-muted-foreground">por boleta</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <FiCalendar className="size-4" />
          <span>{formatDate(raffle.drawDate)}</span>
        </div>
      </CardContent>

      <CardFooter className="justify-between gap-3">
        <span className="text-xs text-muted-foreground">
          Creada {formatShortDate(raffle.createdAt)}
        </span>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Eliminar ${raffle.name}`}
              disabled={isDeleting}
            >
              {isDeleting ? <FiLoader className="animate-spin" /> : <FiTrash2 />}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar esta rifa?</AlertDialogTitle>
              <AlertDialogDescription>
                Se eliminará «{raffle.name}» de forma permanente. Esta acción no se puede deshacer.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => void handleDelete()}>
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
