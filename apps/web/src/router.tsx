import { Suspense, lazy, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppLayout } from '@/components/layout/app-layout';

const LoginPage = lazy(() =>
  import('@/pages/login-page').then((module) => ({ default: module.LoginPage })),
);
const PublicRegistrationPage = lazy(() =>
  import('@/pages/public-registration-page').then((module) => ({
    default: module.PublicRegistrationPage,
  })),
);
const SoldTicketsPage = lazy(() =>
  import('@/pages/sold-tickets-page').then((module) => ({
    default: module.SoldTicketsPage,
  })),
);
const VerificationPage = lazy(() =>
  import('@/pages/verification-page').then((module) => ({
    default: module.VerificationPage,
  })),
);
const TicketGenerationPage = lazy(() =>
  import('@/pages/ticket-generation-page').then((module) => ({
    default: module.TicketGenerationPage,
  })),
);
const ProfilePage = lazy(() =>
  import('@/pages/profile-page').then((module) => ({ default: module.ProfilePage })),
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
    path: '/login',
    element: withSuspense(<LoginPage />),
  },
  {
    path: '/registro',
    element: withSuspense(<PublicRegistrationPage />),
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: withSuspense(<SoldTicketsPage />) },
      { path: 'verificacion', element: withSuspense(<VerificationPage />) },
      { path: 'tickets', element: withSuspense(<TicketGenerationPage />) },
      { path: 'perfil', element: withSuspense(<ProfilePage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    path: '*',
    element: withSuspense(<NotFoundPage />),
  },
]);
