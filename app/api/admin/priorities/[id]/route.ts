import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { prioritySchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'priorities:edit');
    const body = await req.json();
    const parsed = prioritySchema.partial().parse(body);

    const existing = await prisma.developmentPriority.findUnique({
      where: { id: params.id },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Priority not found.' }, { status: 404 });
    }

    const item = await prisma.developmentPriority.update({
      where: { id: params.id },
      data: {
        slug: parsed.slug ?? existing.slug,
        titleBn: parsed.titleBn !== undefined ? sanitizeText(parsed.titleBn) : existing.titleBn,
        titleEn:
          parsed.titleEn !== undefined ? sanitizeOptionalText(parsed.titleEn) : existing.titleEn,
        descriptionBn:
          parsed.descriptionBn !== undefined
            ? sanitizeText(parsed.descriptionBn)
            : existing.descriptionBn,
        descriptionEn:
          parsed.descriptionEn !== undefined
            ? sanitizeOptionalText(parsed.descriptionEn)
            : existing.descriptionEn,
        icon: parsed.icon !== undefined ? sanitizeText(parsed.icon) : existing.icon,
        detailsBn:
          parsed.detailsBn !== undefined
            ? parsed.detailsBn.map((d) => sanitizeText(d))
            : (existing.detailsBn as string[]),
        detailsEn:
          parsed.detailsEn !== undefined
            ? parsed.detailsEn
              ? parsed.detailsEn.map((d) => sanitizeText(d))
              : undefined
            : undefined,
        imageId: parsed.imageId !== undefined ? parsed.imageId || null : existing.imageId,
        sortOrder: parsed.sortOrder ?? existing.sortOrder,
        isPublished: parsed.isPublished ?? existing.isPublished,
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
      module: 'priorities',
      recordId: item.id,
      summary: `Updated development priority "${item.titleBn}"`,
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
    const user = await requireApiAuth(req, 'priorities:delete');
    const existing = await prisma.developmentPriority.findUnique({
      where: { id: params.id },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Priority not found.' }, { status: 404 });
    }

    await prisma.developmentPriority.delete({ where: { id: params.id } });
    revalidatePublicSite();

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      module: 'priorities',
      recordId: params.id,
      summary: `Deleted development priority "${existing.titleBn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
