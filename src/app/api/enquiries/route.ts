import { NextRequest, NextResponse } from 'next/server';
import { getEnquiries, createEnquiry } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const FORMSPREE_ENDPOINT = process.env.FORMSPREE_ENDPOINT || 'https://formspree.io/f/xrpqkwzl';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const enquiries = await getEnquiries();
    return NextResponse.json(enquiries);
  } catch (error) {
    console.error('Failed to fetch enquiries:', error);
    return NextResponse.json({ error: 'Failed to fetch enquiries' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    if (!data.name || !data.message) {
      return NextResponse.json({ error: 'Name and message are required' }, { status: 400 });
    }

    // 1. Route the enquiry to FormSpree
    try {
      const formspreeRes = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email || undefined,
          phone: data.phone || undefined,
          message: data.message,
          _subject: `New Enquiry from ${data.name} (Sant Complex)`,
        }),
      });

      if (!formspreeRes.ok) {
        const errorText = await formspreeRes.text();
        console.warn('FormSpree returned non-200 response:', formspreeRes.status, errorText);
      }
    } catch (fsErr) {
      console.error('Failed to send enquiry to FormSpree:', fsErr);
    }

    // 2. Persist in database & fallback for Admin Panel visibility
    const enquiry = await createEnquiry({
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      message: data.message,
    });

    return NextResponse.json(enquiry, { status: 201 });
  } catch (error) {
    console.error('Failed to process enquiry:', error);
    return NextResponse.json({ error: 'Failed to create enquiry' }, { status: 500 });
  }
}
