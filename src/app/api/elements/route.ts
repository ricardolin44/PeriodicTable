import { NextRequest, NextResponse } from 'next/server';
import { ELEMENTS, findElement } from '@/lib/elements';

/**
 * GET /api/elements            → all 118 elements
 * GET /api/elements?id=26      → one element by atomic number
 * GET /api/elements?id=Fe      → one element by symbol (or name), case-insensitive
 */
export function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');
  if (id === null) return NextResponse.json(ELEMENTS);

  const element = findElement(id);
  if (!element) {
    return NextResponse.json({ error: `Element "${id}" not found` }, { status: 404 });
  }
  return NextResponse.json(element);
}
