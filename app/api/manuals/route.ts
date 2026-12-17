import { NextRequest, NextResponse } from 'next/server';
import { listInteractiveCatalog } from '@/lib/storage';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('q') ?? '';
  const brand = searchParams.get('brand') ?? '';

  try {
    const catalog = await listInteractiveCatalog({ query, brand });
    return NextResponse.json(catalog);
  } catch (error) {
    console.error('Error listing interactive manuals:', error);
    return NextResponse.json(
      { error: 'No se pudo leer la carpeta PDF INTERACTIVOS.' },
      { status: 500 }
    );
  }
}
