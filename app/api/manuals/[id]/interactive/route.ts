import { promises as fs } from 'node:fs';
import { NextResponse } from 'next/server';
import { getInteractiveEntryById } from '@/lib/storage';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const entry = await getInteractiveEntryById(id);
    if (!entry) {
      return NextResponse.json(
        { error: 'Manual interactivo no encontrado.' },
        { status: 404 }
      );
    }

    const html = await fs.readFile(entry.htmlPath, 'utf-8');
    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo cargar el manual HTML interactivo.' },
      { status: 500 }
    );
  }
}
