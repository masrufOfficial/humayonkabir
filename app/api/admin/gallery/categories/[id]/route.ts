import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { galleryCategorySchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'gallery:edit');
    const body = await req.json();
    const parsed = galleryCategorySchema.partial().parse(body);

    const existing = await prisma.galleryCategory.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Category not found.' }, { status: 404 });
    }

    const category = await prisma.galleryCategory.update({
      where: { id: params.id },
      data: {
        slug: parsed.slug ?? existing.slug,
        nameBn: parsed.nameBn !== undefined ? sanitizeText(parsed.nameBn) : existing.nameBn,
        nameEn: parsed.nameEn !== undefined ? sanitizeText(parsed.nameEn) : existing.nameEn,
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
      },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE_CATEGORY',
      module: 'gallery',
      recordId: category.id,
      summary: `Updated gallery category "${category.nameEn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ category });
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
    const count = await prisma.galleryItem.count({ where: { categoryId: params.id } });
    if (count > 0) {
      return NextResponse.json(
        { error: `Cannot delete category with ${count} gallery item(s). Move or delete them first.` },
        { status: 409 }
      );
    }

    const existing = await prisma.galleryCategory.delete({ where: { id: params.id } });
    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE_CATEGORY',
      module: 'gallery',
      recordId: params.id,
      summary: `Deleted gallery category "${existing.nameEn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
