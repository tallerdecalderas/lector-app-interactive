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
    if (!entry || !entry.pdfPath || !entry.manual.pdfFileName) {
      return NextResponse.json(
        { error: 'No hay PDF original asociado en la carpeta PDF/.' },
        { status: 404 }
      );
    }

    const pdfBytes = await fs.readFile(entry.pdfPath);
    return new NextResponse(pdfBytes, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${encodeURIComponent(entry.manual.pdfFileName)}"`,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo servir el archivo PDF original.' },
      { status: 404 }
    );
  }
}
