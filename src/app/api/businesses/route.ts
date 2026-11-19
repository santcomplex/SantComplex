import { NextRequest, NextResponse } from 'next/server';
import { getBusinesses, createBusiness } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const includeHidden = url.searchParams.get('all') === 'true';
    const businesses = await getBusinesses({ includeHidden });
    return NextResponse.json(businesses);
  } catch (error) {
    console.error('Failed to fetch businesses:', error);
    return NextResponse.json({ error: 'Failed to fetch businesses' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    if (!data.name || !data.category || !data.floor) {
      return NextResponse.json(
        { error: 'Name, category, and floor are required.' },
        { status: 400 }
      );
    }
    const business = await createBusiness(data);
    return NextResponse.json(business, { status: 201 });
  } catch (error) {
    console.error('Failed to create business:', error);
    return NextResponse.json({ error: 'Failed to create business' }, { status: 500 });
  }
}
