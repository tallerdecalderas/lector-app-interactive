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

    return NextResponse.json({ manual: entry.manual });
  } catch {
    return NextResponse.json(
      { error: 'Identificador de manual inválido.' },
      { status: 400 }
    );
  }
}
