import { NextResponse } from 'next/server';
import { getSpaces } from '@/lib/data';

export async function GET() {
  try {
    const spaces = await getSpaces();
    return NextResponse.json(spaces);
  } catch (error) {
    console.error('Failed to fetch spaces:', error);
    return NextResponse.json({ error: 'Failed to fetch spaces' }, { status: 500 });
  }
}
