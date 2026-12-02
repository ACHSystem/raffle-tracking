import { useEffect } from 'react';
import { FiAlertCircle, FiInbox, FiPlus, FiRefreshCw } from 'react-icons/fi';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { RaffleCard } from '@/features/raffles/raffle-card';
import { RaffleForm } from '@/features/raffles/raffle-form';
import { useRafflesStore } from '@/features/raffles/raffles.store';
import { useState } from 'react';

export function RafflesPage() {
  const raffles = useRafflesStore((state) => state.raffles);
  const isLoading = useRafflesStore((state) => state.isLoading);
  const hasLoaded = useRafflesStore((state) => state.hasLoaded);
  const error = useRafflesStore((state) => state.error);
  const loadRaffles = useRafflesStore((state) => state.loadRaffles);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    void loadRaffles();
  }, [loadRaffles]);

  const activeCount = raffles.filter((raffle) => raffle.status === 'ACTIVE').length;
  const finishedCount = raffles.filter((raffle) => raffle.status === 'FINISHED').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">Panel de rifas</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Tus rifas</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Crea rifas, define el precio de la boleta y la fecha del sorteo. Los datos se guardan en
            PostgreSQL (Neon).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => void loadRaffles(true)} disabled={isLoading}>
            <FiRefreshCw className={isLoading ? 'animate-spin' : undefined} />
            Actualizar
          </Button>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <FiPlus />
                Nueva rifa
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Crear rifa</DialogTitle>
                <DialogDescription>
                  Completa la información básica. Podrás editarla más adelante desde la API.
                </DialogDescription>
              </DialogHeader>
              <RaffleForm
                onSuccess={() => setIsCreateOpen(false)}
                onCancel={() => setIsCreateOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card size="sm">
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total</p>
              <p className="mt-1 text-2xl font-semibold">{raffles.length}</p>
            </div>
            <span className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <FiInbox className="size-4" />
            </span>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Activas</p>
              <p className="mt-1 text-2xl font-semibold">{activeCount}</p>
            </div>
            <span className="size-2.5 rounded-full bg-emerald-500" />
          </CardContent>
        </Card>
        <Card size="sm">
          <CardContent className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Finalizadas</p>
              <p className="mt-1 text-2xl font-semibold">{finishedCount}</p>
            </div>
            <span className="size-2.5 rounded-full bg-muted-foreground/40" />
          </CardContent>
        </Card>
      </div>

      {error && raffles.length === 0 ? (
        <Alert variant="destructive">
          <FiAlertCircle />
          <AlertTitle>No pudimos cargar las rifas</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-3">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={() => void loadRaffles(true)}>
              Reintentar
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {isLoading && !hasLoaded ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="flex flex-col gap-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="mt-4 h-8 w-24" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      {!isLoading && !error && raffles.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-14 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <FiInbox className="size-5" />
            </span>
            <div>
              <p className="font-medium">Todavía no hay rifas</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Crea la primera para ver el flujo completo funcionando.
              </p>
            </div>
            <Button onClick={() => setIsCreateOpen(true)}>
              <FiPlus />
              Crear la primera rifa
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {raffles.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {raffles.map((raffle) => (
            <RaffleCard key={raffle.id} raffle={raffle} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
