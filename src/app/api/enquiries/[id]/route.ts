import { NextRequest, NextResponse } from 'next/server';
import { updateEnquiryStatus, deleteEnquiry } from '@/lib/data';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const status = body.status as 'NEW' | 'READ' | 'ARCHIVED';
    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }
    await updateEnquiryStatus(id, status);
    return NextResponse.json({ success: true, status });
  } catch (error) {
    console.error('Failed to update enquiry status:', error);
    return NextResponse.json({ error: 'Failed to update enquiry' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await deleteEnquiry(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete enquiry:', error);
    return NextResponse.json({ error: 'Failed to delete enquiry' }, { status: 500 });
  }
}
