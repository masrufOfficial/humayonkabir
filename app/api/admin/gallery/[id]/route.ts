import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { galleryItemSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'gallery:edit');
    const body = await req.json();
    const parsed = galleryItemSchema.partial().parse(body);

    const existing = await prisma.galleryItem.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Gallery item not found.' }, { status: 404 });
    }

    const item = await prisma.galleryItem.update({
      where: { id: params.id },
      data: {
        categoryId: parsed.categoryId ?? existing.categoryId,
        mediaId: parsed.mediaId ?? existing.mediaId,
        titleBn: parsed.titleBn !== undefined ? sanitizeText(parsed.titleBn) : existing.titleBn,
        titleEn:
          parsed.titleEn !== undefined ? sanitizeOptionalText(parsed.titleEn) : existing.titleEn,
        descriptionBn:
          parsed.descriptionBn !== undefined
            ? sanitizeOptionalText(parsed.descriptionBn)
            : existing.descriptionBn,
        descriptionEn:
          parsed.descriptionEn !== undefined
            ? sanitizeOptionalText(parsed.descriptionEn)
            : existing.descriptionEn,
        sortOrder: parsed.sortOrder ?? existing.sortOrder,
        isPublished: parsed.isPublished ?? existing.isPublished,
        publishedAt:
          parsed.isPublished === true
            ? existing.publishedAt ?? new Date()
            : parsed.isPublished === false
              ? null
              : existing.publishedAt,
      },
      include: { media: true, category: true },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE',
      module: 'gallery',
      recordId: item.id,
      summary: `Updated gallery item "${item.titleBn}"`,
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
    const user = await requireApiAuth(req, 'gallery:delete');
    const existing = await prisma.galleryItem.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Gallery item not found.' }, { status: 404 });
    }

    await prisma.galleryItem.delete({ where: { id: params.id } });
    revalidatePublicSite();

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      module: 'gallery',
      recordId: params.id,
      summary: `Removed gallery item "${existing.titleBn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
