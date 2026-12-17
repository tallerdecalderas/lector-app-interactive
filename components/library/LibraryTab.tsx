'use client';

import { useEffect, useState } from 'react';
import { BookOpen, FileText, FolderOpen, Layers, Search } from 'lucide-react';
import type { InteractiveManual } from '@/lib/schemas';

interface LibraryTabProps {
  onOpenManual: (id: string) => void;
}

export function LibraryTab({ onOpenManual }: LibraryTabProps) {
  const [manuals, setManuals] = useState<InteractiveManual[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function fetchCatalog() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (selectedBrand) params.set('brand', selectedBrand);

        const res = await fetch(`/api/manuals?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          manuals: InteractiveManual[];
          brands: string[];
        };
        if (!cancelled) {
          setManuals(data.manuals);
          setBrands(data.brands);
        }
      } catch {
        // Ignore abort errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const timer = setTimeout(fetchCatalog, 160);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedBrand]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8" aria-labelledby="library-heading">
      <div className="mb-6 flex flex-col gap-4 border-b border-stone-300 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-[11px] tracking-widest text-stone-500 uppercase">
            Láminas Técnicas HTML · PDF INTERACTIVOS/&lt;Marca&gt;/
          </p>
          <h2 id="library-heading" className="mt-1 text-2xl font-semibold text-stone-900">
            Manuales Interactivos por Marca
          </h2>
        </div>

        <div className="w-full md:max-w-sm">
          <label htmlFor="library-search" className="sr-only">
            Buscar manuales por marca, modelo o código de fallo
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-stone-400"
              aria-hidden="true"
            />
            <input
              id="library-search"
              type="search"
              placeholder="Buscar marca, modelo o código (ej. E08, Xa30)…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full border border-stone-300 bg-white py-2 pr-3 pl-9 text-sm text-stone-900 focus-visible:outline-2 focus-visible:outline-[#1F5BFF]"
            />
          </div>
        </div>
      </div>

      {/* Brand Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por marca">
        <span className="mr-1 font-mono text-[10px] tracking-wider text-stone-500 uppercase">
          Marcas:
        </span>
        <button
          type="button"
          onClick={() => setSelectedBrand('')}
          aria-pressed={selectedBrand === ''}
          className={`border px-3 py-1 font-mono text-xs transition-colors ${
            selectedBrand === ''
              ? 'border-stone-900 bg-stone-900 text-white'
              : 'border-stone-300 bg-[#F7F4ED] text-stone-700 hover:border-stone-700'
          }`}
        >
          Todas
        </button>
        {brands.map((brand) => (
          <button
            key={brand}
            type="button"
            onClick={() => setSelectedBrand(brand)}
            aria-pressed={selectedBrand === brand}
            className={`border px-3 py-1 font-mono text-xs transition-colors ${
              selectedBrand === brand
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-[#F7F4ED] text-stone-700 hover:border-stone-700'
            }`}
          >
            {brand}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-16 text-center font-mono text-xs text-stone-500">
          Leyendo láminas de PDF INTERACTIVOS…
        </div>
      ) : manuals.length === 0 ? (
        <div className="border border-dashed border-stone-400 bg-[#F7F4ED] px-6 py-14 text-center">
          <FolderOpen className="mx-auto mb-3 h-7 w-7 text-stone-500" aria-hidden="true" />
          <p className="text-base font-medium text-stone-900">
            {query || selectedBrand
              ? 'No hay manuales interactivos que coincidan con tu búsqueda.'
              : 'Todavía no hay archivos HTML dentro de subcarpetas de marca en PDF INTERACTIVOS/.'}
          </p>
          <p className="mt-1 font-mono text-xs text-stone-600">
            Estructura esperada: PDF INTERACTIVOS/&lt;Marca&gt;/&lt;Nombre-Manual&gt;.html
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {manuals.map((manual) => (
            <article
              key={manual.id}
              className="flex flex-col justify-between border border-stone-300 bg-[#F7F4ED] p-5 transition-colors hover:border-stone-800"
            >
              <div>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="border border-stone-800 bg-stone-900 px-2 py-0.5 font-mono text-[10px] tracking-wider text-white uppercase">
                    {manual.brand}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#D9480F] uppercase">
                    <Layers className="h-3 w-3" aria-hidden="true" />
                    HTML Interactivo
                  </span>
                </div>

                <h3 className="text-lg font-semibold leading-snug text-stone-900">
                  {manual.title}
                </h3>

                {manual.description && (
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-stone-600">
                    {manual.description}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-stone-500">
                  <span>{(manual.fileSize / 1024).toFixed(0)} KB</span>
                  <span>
                    {new Intl.DateTimeFormat('es-AR', {
                      dateStyle: 'medium',
                    }).format(new Date(manual.updatedAt))}
                  </span>
                  {manual.pdfFileName && (
                    <span className="inline-flex items-center gap-1 text-[#1F5BFF]">
                      <FileText className="h-3 w-3" aria-hidden="true" />
                      PDF original
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-stone-300 pt-3">
                <button
                  type="button"
                  onClick={() => onOpenManual(manual.id)}
                  className="inline-flex items-center gap-2 border border-stone-900 bg-stone-900 px-3.5 py-1.5 font-mono text-xs text-white uppercase transition-colors hover:bg-stone-800"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Abrir lámina interactiva
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
