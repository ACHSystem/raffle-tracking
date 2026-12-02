import JsBarcode from 'jsbarcode';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface BarcodeProps {
  value: string;
  className?: string;
}

export function Barcode({ value, className }: BarcodeProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) {
      return;
    }

    JsBarcode(svgRef.current, value, {
      format: 'CODE128',
      lineColor: '#1F2E4A',
      background: 'transparent',
      width: 2,
      height: 48,
      displayValue: true,
      font: 'Special Elite',
      fontSize: 12,
      textMargin: 4,
      margin: 0,
    });
  }, [value]);

  return (
    <svg
      ref={svgRef}
      className={cn('mx-auto max-w-full', className)}
      role="img"
      aria-label={`Código de barras del ticket ${value}`}
    />
  );
}
