import { Suspense, lazy, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/components/layout/app-layout';
import { HomePage } from '@/pages/home-page';

const RafflesPage = lazy(() =>
  import('@/pages/raffles-page').then((module) => ({ default: module.RafflesPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/not-found-page').then((module) => ({ default: module.NotFoundPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-[50svh] items-center justify-center text-sm text-muted-foreground">
      Cargando…
    </div>
  );
}

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'rifas', element: withSuspense(<RafflesPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
]);
