import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { activitySchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'activities:view');
    const items = await prisma.activity.findMany({
      include: { image: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'activities:create');
    const body = await req.json();
    const parsed = activitySchema.parse(body);

    const maxOrder = await prisma.activity.aggregate({ _max: { sortOrder: true } });

    const item = await prisma.activity.create({
      data: {
        titleBn: sanitizeText(parsed.titleBn),
        titleEn: sanitizeOptionalText(parsed.titleEn),
        dateLabelBn: sanitizeText(parsed.dateLabelBn),
        dateLabelEn: sanitizeOptionalText(parsed.dateLabelEn),
        locationBn: sanitizeText(parsed.locationBn),
        locationEn: sanitizeOptionalText(parsed.locationEn),
        categoryBn: sanitizeText(parsed.categoryBn),
        categoryEn: sanitizeOptionalText(parsed.categoryEn),
        descriptionBn: sanitizeText(parsed.descriptionBn),
        descriptionEn: sanitizeOptionalText(parsed.descriptionEn),
        detailsBn: sanitizeText(parsed.detailsBn),
        detailsEn: sanitizeOptionalText(parsed.detailsEn),
        statusTextBn: sanitizeText(parsed.statusTextBn),
        statusTextEn: sanitizeOptionalText(parsed.statusTextEn),
        imageId: parsed.imageId || null,
        isVerified: parsed.isVerified,
        isPublished: parsed.isPublished,
        sortOrder: parsed.sortOrder ?? (maxOrder._max.sortOrder ?? 0) + 1,
        publishedAt: parsed.isPublished ? new Date() : null,
      },
      include: { image: true },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'CREATE',
      module: 'activities',
      recordId: item.id,
      summary: `Created campaign activity "${item.titleBn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
