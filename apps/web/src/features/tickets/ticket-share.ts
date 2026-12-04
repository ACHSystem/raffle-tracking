import { toPng } from 'html-to-image';

export type TicketShareResult = 'shared' | 'downloaded';

interface TicketShareOptions {
  title: string;
  text?: string;
  filePrefix?: string;
}

function sanitizeFileName(value: string): string {
  const cleaned = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();

  return cleaned || 'ticket';
}

function downloadFile(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');

  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function renderTicketFile(node: HTMLElement, fileName: string): Promise<File> {
  const dataUrl = await toPng(node, {
    pixelRatio: 3,
    cacheBust: true,
    backgroundColor: '#4a1521',
  });

  const response = await fetch(dataUrl);
  const blob = await response.blob();

  return new File([blob], fileName, { type: 'image/png' });
}

export async function shareTicketImages(
  nodes: HTMLElement[],
  { title, text, filePrefix = 'ticket' }: TicketShareOptions,
): Promise<TicketShareResult> {
  if (nodes.length === 0) {
    throw new Error('No hay tickets para compartir.');
  }

  const files: File[] = [];

  for (const [index, node] of nodes.entries()) {
    const suffix = nodes.length > 1 ? `-${index + 1}` : '';
    files.push(await renderTicketFile(node, `${sanitizeFileName(filePrefix)}${suffix}.png`));
  }

  if (
    typeof navigator.canShare === 'function' &&
    typeof navigator.share === 'function' &&
    navigator.canShare({ files })
  ) {
    try {
      await navigator.share({ files, title, text });
      return 'shared';
    } catch (error) {
      // Si el usuario cancela, no descargamos nada.
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }

      // Si el sistema rechaza compartir, caemos en la descarga.
    }
  }

  files.forEach((file, index) => {
    window.setTimeout(() => downloadFile(file), index * 250);
  });

  return 'downloaded';
}
