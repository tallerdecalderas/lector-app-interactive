'use client';

import { startTransition, useState, ViewTransition } from 'react';
import { BookOpen } from 'lucide-react';
import { LibraryTab } from './library/LibraryTab';
import { ManualReader } from './reader/ManualReader';

export function AppShell() {
  const [activeManualId, setActiveManualId] = useState<string | null>(null);

  function openManual(id: string) {
    startTransition(() => {
      setActiveManualId(id);
    });
  }

  function closeReader() {
    startTransition(() => {
      setActiveManualId(null);
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#EFEBE3] text-[#1A1A1A]">
      <header className="border-b border-stone-800 bg-[#EFEBE3]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-baseline gap-3">
            <button
              type="button"
              onClick={closeReader}
              className="text-left text-lg font-semibold tracking-tight text-stone-900 hover:opacity-80"
            >
              Biblioteca de Manuales Interactivos
            </button>
            <span className="hidden font-mono text-[10px] tracking-widest text-stone-500 uppercase sm:inline">
              Láminas Técnicas HTML por Marca
            </span>
          </div>

          <nav aria-label="Navegación principal" className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeReader}
              aria-current={!activeManualId ? 'page' : undefined}
              className={`inline-flex items-center gap-2 border px-3.5 py-1.5 font-mono text-xs uppercase transition-colors ${
                !activeManualId
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-[#F7F4ED] text-stone-800 hover:border-stone-700'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Biblioteca
            </button>
          </nav>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <ViewTransition>
          {activeManualId ? (
            <ManualReader
              key={activeManualId}
              manualId={activeManualId}
              onBack={closeReader}
            />
          ) : (
            <LibraryTab onOpenManual={openManual} />
          )}
        </ViewTransition>
      </main>
    </div>
  );
}
