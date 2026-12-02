import { useEffect, useState } from 'react';
import {
  FiArrowRight,
  FiCheckCircle,
  FiCloud,
  FiMonitor,
  FiPackage,
  FiServer,
  FiXCircle,
} from 'react-icons/fi';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getHealth } from '@/features/raffles/raffles.api';

type HealthState = 'checking' | 'online' | 'offline';

const stackItems = [
  {
    icon: FiMonitor,
    title: 'Frontend',
    description:
      'React 19, Vite 8, Tailwind CSS 4, shadcn/ui, React Router, Zustand y React Hook Form.',
  },
  {
    icon: FiServer,
    title: 'Backend',
    description: 'NestJS 12 con validación Zod, Prisma 7 y PostgreSQL alojado en Neon.',
  },
  {
    icon: FiPackage,
    title: 'Monorepo',
    description: 'pnpm workspaces + Turborepo, con tipos y esquemas compartidos entre web y api.',
  },
];

const healthCopy: Record<HealthState, string> = {
  checking: 'Verificando API…',
  online: 'API conectada',
  offline: 'API sin conexión',
};

export function HomePage() {
  const [health, setHealth] = useState<HealthState>('checking');

  useEffect(() => {
    let active = true;

    const check = async () => {
      try {
        await getHealth();

        if (active) {
          setHealth('online');
        }
      } catch {
        if (active) {
          setHealth('offline');
        }
      }
    };

    void check();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-10">
      <section className="relative overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-background to-background px-6 py-12 md:px-12 md:py-16">
        <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative z-10 max-w-3xl">
          <Badge variant="outline" className="mb-5 gap-2 border-primary/20 bg-background/70">
            <FiCheckCircle className="text-emerald-500" />
            Monorepo listo para producir
          </Badge>

          <h1 className="text-4xl leading-tight font-semibold tracking-tight md:text-6xl">
            Tus rifas, ordenadas de principio a fin.
          </h1>

          <p className="mt-5 max-w-2xl text-base text-muted-foreground md:text-lg">
            Raffle Tracking es una base full-stack con React, NestJS y Prisma. Crea rifas, controla
            su estado y mantén la información sincronizada con Neon.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/rifas">
                Ver rifas
                <FiArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/rifas">Crear una rifa</Link>
            </Button>
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            {health === 'online' ? (
              <FiCheckCircle className="text-emerald-500" />
            ) : (
              <FiXCircle
                className={health === 'offline' ? 'text-destructive' : 'text-muted-foreground'}
              />
            )}
            <span>{healthCopy[health]}</span>
            <span className="text-border">·</span>
            <FiCloud className="size-4" />
            <span>PostgreSQL en Neon</span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {stackItems.map(({ icon: Icon, title, description }) => (
          <Card key={title}>
            <CardHeader>
              <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
                <Icon className="size-5" />
              </span>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="rounded-2xl border bg-card p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">¿Cómo está armado?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Un solo repositorio, dos aplicaciones y un paquete de contratos compartidos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['apps/web', 'apps/api', 'packages/shared'].map((item) => (
              <code key={item} className="rounded-md bg-muted px-2 py-1 text-xs">
                {item}
              </code>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
