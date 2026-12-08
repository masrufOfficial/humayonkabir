import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { activitySchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'activities:edit');
    const body = await req.json();
    const parsed = activitySchema.partial().parse(body);

    const existing = await prisma.activity.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Activity not found.' }, { status: 404 });
    }

    const item = await prisma.activity.update({
      where: { id: params.id },
      data: {
        titleBn: parsed.titleBn !== undefined ? sanitizeText(parsed.titleBn) : existing.titleBn,
        titleEn:
          parsed.titleEn !== undefined ? sanitizeOptionalText(parsed.titleEn) : existing.titleEn,
        dateLabelBn:
          parsed.dateLabelBn !== undefined ? sanitizeText(parsed.dateLabelBn) : existing.dateLabelBn,
        dateLabelEn:
          parsed.dateLabelEn !== undefined
            ? sanitizeOptionalText(parsed.dateLabelEn)
            : existing.dateLabelEn,
        locationBn:
          parsed.locationBn !== undefined ? sanitizeText(parsed.locationBn) : existing.locationBn,
        locationEn:
          parsed.locationEn !== undefined
            ? sanitizeOptionalText(parsed.locationEn)
            : existing.locationEn,
        categoryBn:
          parsed.categoryBn !== undefined ? sanitizeText(parsed.categoryBn) : existing.categoryBn,
        categoryEn:
          parsed.categoryEn !== undefined
            ? sanitizeOptionalText(parsed.categoryEn)
            : existing.categoryEn,
        descriptionBn:
          parsed.descriptionBn !== undefined
            ? sanitizeText(parsed.descriptionBn)
            : existing.descriptionBn,
        descriptionEn:
          parsed.descriptionEn !== undefined
            ? sanitizeOptionalText(parsed.descriptionEn)
            : existing.descriptionEn,
        detailsBn:
          parsed.detailsBn !== undefined ? sanitizeText(parsed.detailsBn) : existing.detailsBn,
        detailsEn:
          parsed.detailsEn !== undefined ? sanitizeOptionalText(parsed.detailsEn) : existing.detailsEn,
        statusTextBn:
          parsed.statusTextBn !== undefined
            ? sanitizeText(parsed.statusTextBn)
            : existing.statusTextBn,
        statusTextEn:
          parsed.statusTextEn !== undefined
            ? sanitizeOptionalText(parsed.statusTextEn)
            : existing.statusTextEn,
        imageId: parsed.imageId !== undefined ? parsed.imageId || null : existing.imageId,
        isVerified: parsed.isVerified ?? existing.isVerified,
        isPublished: parsed.isPublished ?? existing.isPublished,
        sortOrder: parsed.sortOrder ?? existing.sortOrder,
        publishedAt:
          parsed.isPublished === true
            ? existing.publishedAt ?? new Date()
            : parsed.isPublished === false
              ? null
              : existing.publishedAt,
      },
      include: { image: true },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE',
      module: 'activities',
      recordId: item.id,
      summary: `Updated campaign activity "${item.titleBn}"`,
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
    const user = await requireApiAuth(req, 'activities:delete');
    const existing = await prisma.activity.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Activity not found.' }, { status: 404 });
    }

    await prisma.activity.delete({ where: { id: params.id } });
    revalidatePublicSite();

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      module: 'activities',
      recordId: params.id,
      summary: `Deleted campaign activity "${existing.titleBn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
