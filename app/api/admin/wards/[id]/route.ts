import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { wardUpdateSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'wards:edit');
    const body = await req.json();
    const parsed = wardUpdateSchema.parse(body);

    const existing = await prisma.ward.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Ward not found.' }, { status: 404 });
    }

    const ward = await prisma.ward.update({
      where: { id: params.id },
      data: {
        nameBn: sanitizeText(parsed.nameBn),
        nameEn: sanitizeText(parsed.nameEn),
        descriptionBn: sanitizeOptionalText(parsed.descriptionBn),
        descriptionEn: sanitizeOptionalText(parsed.descriptionEn),
        infoBn: sanitizeOptionalText(parsed.infoBn),
        infoEn: sanitizeOptionalText(parsed.infoEn),
        publicServicesBn: sanitizeOptionalText(parsed.publicServicesBn),
        publicServicesEn: sanitizeOptionalText(parsed.publicServicesEn),
        imageId: parsed.imageId || null,
        isPublished: parsed.isPublished,
        publishedAt: parsed.isPublished ? existing.publishedAt ?? new Date() : null,
      },
      include: {
        image: true,
        _count: { select: { feedbackSubmissions: true } },
      },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE',
      module: 'wards',
      recordId: ward.id,
      summary: `Updated ${ward.nameEn} (${ward.isPublished ? 'Published' : 'Unpublished'})`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ ward });
  } catch (err) {
    return handleApiError(err);
  }
}
