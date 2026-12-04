import { cn } from '@/lib/utils';

interface BrandMarkProps {
  className?: string;
  compact?: boolean;
}

export function BrandMark({ className, compact = false }: BrandMarkProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span className="flex size-10 items-center justify-center rounded-full bg-brand-cream p-0.5 shadow-sm">
        <img
          src="/logo.png"
          alt=""
          width={412}
          height={458}
          className="size-full rounded-full object-contain"
        />
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="brand-heading text-base text-brand-offwhite">MED COM</span>
          <span className="mt-1 text-[10px] font-medium tracking-[0.24em] text-brand-cream/65 uppercase">
            Rifas
          </span>
        </span>
      ) : null}
    </div>
  );
}
