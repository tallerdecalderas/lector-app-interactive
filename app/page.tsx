import { Suspense } from 'react';
import { AppShell } from '@/components/AppShell';

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#EFEBE3] font-mono text-xs text-stone-600">
          Cargando Biblioteca de Manuales…
        </div>
      }
    >
      <AppShell />
    </Suspense>
  );
}
