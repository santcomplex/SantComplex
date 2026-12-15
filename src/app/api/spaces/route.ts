import { NextRequest, NextResponse } from 'next/server';
import { getSpaces, createSpace } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const all = url.searchParams.get('all') === 'true';
    if (all && !(await isAdminAuthenticated())) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const spaces = await getSpaces({ all });
    return NextResponse.json(spaces);
  } catch (error) {
    console.error('Failed to fetch spaces:', error);
    return NextResponse.json({ error: 'Failed to fetch spaces' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const data = await req.json();
    if (!data.unitNumber || !data.floor) {
      return NextResponse.json(
        { error: 'Unit number and floor are required.' },
        { status: 400 }
      );
    }
    const space = await createSpace(data);
    return NextResponse.json(space, { status: 201 });
  } catch (error) {
    console.error('Failed to create space:', error);
    return NextResponse.json({ error: 'Failed to create space' }, { status: 500 });
  }
}
