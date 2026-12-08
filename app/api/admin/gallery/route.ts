import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { galleryItemSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'gallery:view');
    const categoryId = req.nextUrl.searchParams.get('categoryId') || undefined;

    const [items, categories] = await Promise.all([
      prisma.galleryItem.findMany({
        where: categoryId ? { categoryId } : undefined,
        include: { media: true, category: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.galleryCategory.findMany({
        include: { _count: { select: { items: true } } },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);

    return NextResponse.json({ items, categories });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'gallery:create');
    const body = await req.json();
    const parsed = galleryItemSchema.parse(body);

    const maxOrder = await prisma.galleryItem.aggregate({ _max: { sortOrder: true } });

    const item = await prisma.galleryItem.create({
      data: {
        categoryId: parsed.categoryId,
        mediaId: parsed.mediaId,
        titleBn: sanitizeText(parsed.titleBn),
        titleEn: sanitizeOptionalText(parsed.titleEn),
        descriptionBn: sanitizeOptionalText(parsed.descriptionBn),
        descriptionEn: sanitizeOptionalText(parsed.descriptionEn),
        sortOrder: parsed.sortOrder || (maxOrder._max.sortOrder ?? 0) + 1,
        isPublished: parsed.isPublished,
        publishedAt: parsed.isPublished ? new Date() : null,
      },
      include: { media: true, category: true },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'CREATE',
      module: 'gallery',
      recordId: item.id,
      summary: `Added gallery image "${item.titleBn}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'gallery:edit');
    const { orderedIds } = reorderSchema.parse(await req.json());

    await prisma.$transaction(
      orderedIds.map((id, idx) =>
        prisma.galleryItem.update({
          where: { id },
          data: { sortOrder: idx + 1 },
        })
      )
    );

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'REORDER',
      module: 'gallery',
      summary: `Reordered ${orderedIds.length} gallery items`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
