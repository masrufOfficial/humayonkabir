import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { prioritySchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'priorities:view');
    const items = await prisma.developmentPriority.findMany({
      include: { image: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'priorities:create');
    const body = await req.json();
    const parsed = prioritySchema.parse(body);

    const maxOrder = await prisma.developmentPriority.aggregate({
      _max: { sortOrder: true },
    });

    const item = await prisma.developmentPriority.create({
      data: {
        slug: parsed.slug,
        titleBn: sanitizeText(parsed.titleBn),
        titleEn: sanitizeOptionalText(parsed.titleEn),
        descriptionBn: sanitizeText(parsed.descriptionBn),
        descriptionEn: sanitizeOptionalText(parsed.descriptionEn),
        icon: sanitizeText(parsed.icon),
        detailsBn: parsed.detailsBn.map((d) => sanitizeText(d)),
        detailsEn: parsed.detailsEn ? parsed.detailsEn.map((d) => sanitizeText(d)) : undefined,
        imageId: parsed.imageId || null,
        sortOrder: parsed.sortOrder ?? (maxOrder._max.sortOrder ?? 0) + 1,
        isPublished: parsed.isPublished ?? true,
        publishedAt: parsed.isPublished === false ? null : new Date(),
      },
      include: { image: true },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'CREATE',
      module: 'priorities',
      recordId: item.id,
      summary: `Created development priority "${item.titleBn}"`,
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
    const user = await requireApiAuth(req, 'priorities:edit');
    const body = await req.json();
    const { orderedIds } = reorderSchema.parse(body);

    await prisma.$transaction(
      orderedIds.map((id, idx) =>
        prisma.developmentPriority.update({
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
      module: 'priorities',
      summary: `Reordered ${orderedIds.length} development priorities`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
