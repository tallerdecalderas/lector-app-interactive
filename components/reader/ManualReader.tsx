'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Layers,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { InteractiveManual } from '@/lib/schemas';

const PdfCanvasViewer = dynamic(
  () => import('./PdfCanvasViewer').then((m) => m.PdfCanvasViewer),
  {
    ssr: false,
    loading: () => (
      <div className="py-16 font-mono text-xs text-stone-500">
        Preparando visor PDF original…
      </div>
    ),
  }
);

interface ManualReaderProps {
  manualId: string;
  onBack: () => void;
}

export function ManualReader({ manualId, onBack }: ManualReaderProps) {
  const [manual, setManual] = useState<InteractiveManual | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'interactive' | 'pdf'>('interactive');
  const [numPages, setNumPages] = useState<number>(1);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.1);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/manuals/${encodeURIComponent(manualId)}`);
        if (!res.ok) throw new Error('No se pudo cargar el manual interactivo.');
        const data = (await res.json()) as { manual: InteractiveManual };
        if (!cancelled) {
          setManual(data.manual);
          setViewMode('interactive');
          setPageNumber(1);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Error al cargar manual.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [manualId]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-20 font-mono text-xs text-stone-600">
        Cargando lámina técnica interactiva…
      </div>
    );
  }

  if (error || !manual) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-sm text-[#D9480F]">{error || 'Manual no disponible.'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 border border-stone-900 px-4 py-2 font-mono text-xs uppercase"
        >
          Volver a Biblioteca
        </button>
      </div>
    );
  }

  const interactiveUrl = `/api/manuals/${encodeURIComponent(manual.id)}/interactive`;
  const pdfUrl = `/api/manuals/${encodeURIComponent(manual.id)}/pdf`;

  return (
    <div className="flex flex-1 flex-col">
      {/* Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300 bg-[#F7F4ED] px-4 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 border border-stone-300 bg-white px-2.5 py-1.5 font-mono text-xs text-stone-800 hover:border-stone-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Biblioteca
          </button>
          <span className="border border-stone-800 bg-stone-900 px-2 py-0.5 font-mono text-[10px] tracking-wider text-white uppercase">
            {manual.brand}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-stone-900">
              {manual.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {manual.pdfFileName && (
            <div
              className="flex border border-stone-300 bg-white p-0.5"
              role="group"
              aria-label="Modo de visualización"
            >
              <button
                type="button"
                onClick={() => setViewMode('interactive')}
                aria-pressed={viewMode === 'interactive'}
                className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] uppercase transition-colors ${
                  viewMode === 'interactive'
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Lámina Interactiva
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                aria-pressed={viewMode === 'pdf'}
                className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] uppercase transition-colors ${
                  viewMode === 'pdf'
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Ver PDF Original
              </button>
            </div>
          )}

          <a
            href={interactiveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 border border-stone-300 bg-white px-2.5 py-1.5 font-mono text-[11px] text-stone-800 uppercase hover:border-stone-900"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Pantalla completa
          </a>
        </div>
      </div>

      {viewMode === 'interactive' ? (
        <div className="flex-1 bg-[#EFEBE3]">
          <iframe
            src={interactiveUrl}
            title={`Lámina técnica interactiva: ${manual.title}`}
            className="h-[calc(100vh-105px)] w-full border-0"
          />
        </div>
      ) : (
        <div className="flex flex-1 flex-col bg-[#E6E1D6]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-300 bg-[#EFEBE3] px-4 py-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={pageNumber <= 1}
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                className="border border-stone-300 bg-white p-1.5 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono text-xs text-stone-800">
                Página {pageNumber} / {numPages}
              </span>
              <button
                type="button"
                aria-label="Página siguiente"
                disabled={pageNumber >= numPages}
                onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
                className="border border-stone-300 bg-white p-1.5 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Alejar zoom"
                onClick={() => setScale((s) => Math.max(0.6, Number((s - 0.15).toFixed(2))))}
                className="border border-stone-300 bg-white p-1.5"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="min-w-[48px] text-center font-mono text-xs text-stone-800">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                aria-label="Acercar zoom"
                onClick={() => setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))))}
                className="border border-stone-300 bg-white p-1.5"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6">
            <PdfCanvasViewer
              pdfUrl={pdfUrl}
              pageNumber={pageNumber}
              scale={scale}
              onLoadSuccess={(total) => setNumPages(total)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
