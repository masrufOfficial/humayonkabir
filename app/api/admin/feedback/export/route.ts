import { NextRequest, NextResponse } from 'next/server';
import { FeedbackStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { escapeCsvCell } from '@/lib/utils/sanitize';
import { recordAuditLog } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'feedback:export');
    const sp = req.nextUrl.searchParams;
    const status = sp.get('status') as FeedbackStatus | null;
    const wardId = sp.get('wardId') || undefined;

    const where: Prisma.CivicFeedbackWhereInput = {};
    if (status && ['NEW', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'].includes(status)) {
      where.status = status;
    }
    if (wardId) where.wardId = wardId;

    const rows = await prisma.civicFeedback.findMany({
      where,
      include: { ward: { select: { nameEn: true, wardNumber: true } } },
      orderBy: { createdAt: 'desc' },
      take: 2000,
    });

    const header = [
      'ID',
      'Submitted At',
      'Citizen Name',
      'Ward',
      'Area',
      'Topic',
      'Status',
      'Message',
      'Retention Delete At',
    ];

    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [
          r.id,
          r.createdAt.toISOString(),
          r.citizenName,
          r.ward ? r.ward.nameEn : '',
          r.areaText,
          r.topic,
          r.status,
          r.message,
          r.retentionDeleteAt ? r.retentionDeleteAt.toISOString() : '',
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'EXPORT_CSV',
      module: 'feedback',
      summary: `Exported ${rows.length} civic feedback records (contact PII excluded by default)`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    const csv = '\uFEFF' + lines.join('\r\n');
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="civic-feedback-${new Date().toISOString().slice(0, 10)}.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
