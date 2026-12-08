import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { contactInfoSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { createAdminNotification, recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'contact:view');
    const contact = await prisma.contactInfo.findUnique({ where: { slug: 'primary' } });
    return NextResponse.json({ contact });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'contact:edit');
    const parsed = contactInfoSchema.parse(await req.json());

    const clean = {
      candidateNameBn: sanitizeText(parsed.candidateNameBn),
      candidateNameEn: sanitizeOptionalText(parsed.candidateNameEn),
      officeTitleBn: sanitizeText(parsed.officeTitleBn),
      officeTitleEn: sanitizeOptionalText(parsed.officeTitleEn),
      officeSubtitleBn: sanitizeOptionalText(parsed.officeSubtitleBn),
      officeSubtitleEn: sanitizeOptionalText(parsed.officeSubtitleEn),
      officeAddressBn: sanitizeText(parsed.officeAddressBn),
      officeAddressEn: sanitizeOptionalText(parsed.officeAddressEn),
      officeHoursBn: sanitizeOptionalText(parsed.officeHoursBn),
      officeHoursEn: sanitizeOptionalText(parsed.officeHoursEn),
      officeInfoBn: sanitizeOptionalText(parsed.officeInfoBn),
      officeInfoEn: sanitizeOptionalText(parsed.officeInfoEn),
      phone: parsed.phone.trim(),
      phoneDisplay: sanitizeText(parsed.phoneDisplay),
      emergencyHotline: parsed.emergencyHotline?.trim() || null,
      email: parsed.email.trim().toLowerCase(),
      whatsapp: parsed.whatsapp?.replace(/[^0-9]/g, '') || null,
      googleMapsUrl: parsed.googleMapsUrl?.trim() || null,
      facebookUrl: parsed.facebookUrl?.trim() || null,
      youtubeUrl: parsed.youtubeUrl?.trim() || null,
      twitterUrl: parsed.twitterUrl?.trim() || null,
      instagramUrl: parsed.instagramUrl?.trim() || null,
      isPublished: parsed.isPublished,
    };

    const contact = await prisma.contactInfo.upsert({
      where: { slug: 'primary' },
      update: clean,
      create: { slug: 'primary', ...clean },
    });

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE',
      module: 'contact',
      recordId: contact.id,
      summary: 'Updated public contact & emergency hotline information',
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    await createAdminNotification({
      type: 'CONTENT_PUBLISHED',
      title: 'Contact Info Updated',
      message: `${user.name} updated the public office and hotline information.`,
      module: 'contact',
      recordId: contact.id,
      linkUrl: '/admin/contact',
    });

    return NextResponse.json({ contact });
  } catch (err) {
    return handleApiError(err);
  }
}
