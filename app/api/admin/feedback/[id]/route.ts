import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { feedbackUpdateSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText } from '@/lib/utils/sanitize';
import { recordAuditLog } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireApiAuth(req, 'feedback:view');
    const item = await prisma.civicFeedback.findUnique({
      where: { id: params.id },
      include: {
        ward: true,
        notes: {
          orderBy: { createdAt: 'desc' },
          include: { author: { select: { id: true, name: true, email: true } } },
        },
      },
    });
    if (!item) {
      return NextResponse.json({ error: 'Feedback submission not found.' }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'feedback:edit');
    const body = await req.json();
    const parsed = feedbackUpdateSchema.parse(body);

    const existing = await prisma.civicFeedback.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Feedback submission not found.' }, { status: 404 });
    }

    const item = await prisma.civicFeedback.update({
      where: { id: params.id },
      data: {
        status: parsed.status ?? existing.status,
        category:
          parsed.category !== undefined ? sanitizeOptionalText(parsed.category) : existing.category,
        wardId: parsed.wardId !== undefined ? parsed.wardId || null : existing.wardId,
      },
      include: {
        ward: true,
        notes: {
          orderBy: { createdAt: 'desc' },
          include: { author: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE_STATUS',
      module: 'feedback',
      recordId: item.id,
      summary: `Updated feedback status from ${existing.status} to ${item.status}`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ item });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'feedback:delete');
    const existing = await prisma.civicFeedback.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Feedback submission not found.' }, { status: 404 });
    }

    await prisma.civicFeedback.delete({ where: { id: params.id } });

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE_RETENTION',
      module: 'feedback',
      recordId: params.id,
      summary: `Deleted civic feedback record (${params.id.slice(-8)}) for data-retention/privacy compliance`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
