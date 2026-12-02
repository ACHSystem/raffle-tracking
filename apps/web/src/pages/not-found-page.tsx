import { FiArrowLeft, FiCompass } from 'react-icons/fi';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center gap-4 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <FiCompass className="size-6" />
      </span>
      <div>
        <p className="text-sm font-medium text-muted-foreground">Error 404</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Esta página no existe</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Puede que el enlace esté mal escrito o que la página se haya movido.
        </p>
      </div>
      <Button asChild variant="outline">
        <Link to="/">
          <FiArrowLeft />
          Volver al inicio
        </Link>
      </Button>
    </div>
  );
}
