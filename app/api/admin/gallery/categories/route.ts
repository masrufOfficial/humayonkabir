import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { galleryCategorySchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'gallery:view');
    const categories = await prisma.galleryCategory.findMany({
      include: { _count: { select: { items: true } } },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json({ categories });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'gallery:create');
    const body = await req.json();
    const parsed = galleryCategorySchema.parse(body);

    const category = await prisma.galleryCategory.create({
      data: {
        slug: parsed.slug,
        nameBn: sanitizeText(parsed.nameBn),
        nameEn: sanitizeText(parsed.nameEn),
        descriptionBn: sanitizeOptionalText(parsed.descriptionBn),
        descriptionEn: sanitizeOptionalText(parsed.descriptionEn),
        sortOrder: parsed.sortOrder,
        isPublished: parsed.isPublished,
      },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'CREATE_CATEGORY',
      module: 'gallery',
      recordId: category.id,
      summary: `Created gallery category "${category.nameEn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
