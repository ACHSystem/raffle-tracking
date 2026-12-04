import JsBarcode from 'jsbarcode';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface BarcodeProps {
  value: string;
  className?: string;
  displayValue?: boolean;
}

export function Barcode({ value, className, displayValue = true }: BarcodeProps) {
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
      displayValue,
      font: 'Special Elite',
      fontSize: 12,
      textMargin: 4,
      margin: 0,
    });
  }, [value, displayValue]);

  return (
    <svg
      ref={svgRef}
      className={cn('mx-auto', className)}
      role="img"
      aria-label={`Código de barras del ticket ${value}`}
    />
  );
}
