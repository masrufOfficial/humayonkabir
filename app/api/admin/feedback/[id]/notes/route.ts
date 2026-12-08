import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { feedbackNoteSchema } from '@/lib/validation/schemas';
import { sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog } from '@/lib/audit/logger';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'feedback:edit');
    const parsed = feedbackNoteSchema.parse(await req.json());

    const exists = await prisma.civicFeedback.findUnique({
      where: { id: params.id },
      select: { id: true },
    });
    if (!exists) {
      return NextResponse.json({ error: 'Feedback submission not found.' }, { status: 404 });
    }

    const note = await prisma.feedbackNote.create({
      data: {
        feedbackId: params.id,
        authorId: user.id,
        note: sanitizeText(parsed.note),
      },
      include: {
        author: { select: { id: true, name: true, email: true } },
      },
    });

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'ADD_NOTE',
      module: 'feedback',
      recordId: params.id,
      summary: `Added internal administrative note to feedback ${params.id.slice(-8)}`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
