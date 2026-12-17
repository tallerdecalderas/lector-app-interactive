'use client';

import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

interface PdfCanvasViewerProps {
  pdfUrl: string;
  pageNumber: number;
  scale: number;
  onLoadSuccess?: (numPages: number) => void;
}

export function PdfCanvasViewer({
  pdfUrl,
  pageNumber,
  scale,
  onLoadSuccess,
}: PdfCanvasViewerProps) {
  return (
    <Document
      file={pdfUrl}
      onLoadSuccess={({ numPages }) => onLoadSuccess?.(numPages)}
      loading={
        <div className="py-16 font-mono text-xs text-stone-500">
          Cargando documento PDF…
        </div>
      }
      error={
        <div className="py-16 font-mono text-xs text-[#D9480F]">
          No se pudo renderizar el documento PDF.
        </div>
      }
      className="flex justify-center"
    >
      <Page
        pageNumber={pageNumber}
        scale={scale}
        renderTextLayer
        renderAnnotationLayer
        className="border border-stone-300 bg-white shadow-sm"
      />
    </Document>
  );
}
