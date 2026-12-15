import { NextResponse } from 'next/server';
import { getStats } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await getStats());
  } catch (error) {
    console.error('Failed to fetch public stats:', error);
    return NextResponse.json({ error: 'Failed to fetch public stats' }, { status: 500 });
  }
}
