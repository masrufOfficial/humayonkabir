import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { handleApiError, requireApiAuth } from '@/lib/auth/guards';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'wards:view');
    const wards = await prisma.ward.findMany({
      include: {
        image: true,
        _count: { select: { feedbackSubmissions: true } },
      },
      orderBy: { wardNumber: 'asc' },
    });
    return NextResponse.json({ wards });
  } catch (err) {
    return handleApiError(err);
  }
}
