import { NextRequest, NextResponse } from 'next/server';
import { getEnquiries, createEnquiry } from '@/lib/data';

export async function GET() {
  try {
    const enquiries = await getEnquiries();
    return NextResponse.json(enquiries);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch enquiries' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    if (!data.name || !data.message) {
      return NextResponse.json({ error: 'Name and message are required' }, { status: 400 });
    }
    const enquiry = await createEnquiry({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      message: data.message,
    });
    return NextResponse.json(enquiry, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create enquiry' }, { status: 500 });
  }
}
