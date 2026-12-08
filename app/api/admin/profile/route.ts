import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { candidateProfileSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { createAdminNotification, recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'profile:view');
    const profile = await prisma.candidateProfile.findUnique({
      where: { slug: 'primary' },
      include: { heroPortraitMedia: true, formalPortraitMedia: true },
    });
    return NextResponse.json({ profile });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = candidateProfileSchema.parse(body);
    const neededPerm = parsed.mode === 'publish' ? 'profile:publish' : 'profile:edit';
    const user = await requireApiAuth(req, neededPerm);

    const cleanData = {
      nameBn: sanitizeText(parsed.nameBn),
      nameEn: sanitizeText(parsed.nameEn),
      designationBn: sanitizeText(parsed.designationBn),
      designationEn: sanitizeOptionalText(parsed.designationEn),
      locationBn: sanitizeText(parsed.locationBn),
      locationEn: sanitizeOptionalText(parsed.locationEn),
      themeBn: sanitizeText(parsed.themeBn),
      themeEn: sanitizeOptionalText(parsed.themeEn),
      eyebrowBn: sanitizeText(parsed.eyebrowBn),
      eyebrowEn: sanitizeOptionalText(parsed.eyebrowEn),
      heroHeadlineBn: sanitizeText(parsed.heroHeadlineBn),
      heroHeadlineEn: sanitizeOptionalText(parsed.heroHeadlineEn),
      heroHeadlineAccentBn: sanitizeText(parsed.heroHeadlineAccentBn),
      heroHeadlineAccentEn: sanitizeOptionalText(parsed.heroHeadlineAccentEn),
      heroSupportBn: sanitizeText(parsed.heroSupportBn),
      heroSupportEn: sanitizeOptionalText(parsed.heroSupportEn),
      heroPortraitUrl: parsed.heroPortraitUrl.trim(),
      formalPortraitUrl: parsed.formalPortraitUrl.trim(),
      heroPortraitMediaId: parsed.heroPortraitMediaId || null,
      formalPortraitMediaId: parsed.formalPortraitMediaId || null,
      bioHeadingBn: sanitizeText(parsed.bioHeadingBn),
      bioHeadingEn: sanitizeOptionalText(parsed.bioHeadingEn),
      bioSubtitleBn: sanitizeOptionalText(parsed.bioSubtitleBn),
      bioSubtitleEn: sanitizeOptionalText(parsed.bioSubtitleEn),
      bioTextBn: sanitizeText(parsed.bioTextBn),
      bioTextEn: sanitizeOptionalText(parsed.bioTextEn),
      bioParagraph2Bn: sanitizeText(parsed.bioParagraph2Bn),
      bioParagraph2En: sanitizeOptionalText(parsed.bioParagraph2En),
      specialMessageBn: sanitizeOptionalText(parsed.specialMessageBn),
      specialMessageEn: sanitizeOptionalText(parsed.specialMessageEn),
      credoQuoteBn: sanitizeOptionalText(parsed.credoQuoteBn),
      credoQuoteEn: sanitizeOptionalText(parsed.credoQuoteEn),
      valuesJson: parsed.valuesJson.map((v) => ({
        title: sanitizeText(v.title),
        description: sanitizeText(v.description),
        icon: sanitizeText(v.icon),
      })),
      visionTitleBn: sanitizeText(parsed.visionTitleBn),
      visionTitleEn: sanitizeOptionalText(parsed.visionTitleEn),
      visionTextBn: sanitizeText(parsed.visionTextBn),
      visionTextEn: sanitizeOptionalText(parsed.visionTextEn),
      visionPointsJson: (parsed.visionPointsJson ?? []).map((p) => sanitizeText(p)),
      missionTitleBn: sanitizeText(parsed.missionTitleBn),
      missionTitleEn: sanitizeOptionalText(parsed.missionTitleEn),
      missionTextBn: sanitizeText(parsed.missionTextBn),
      missionTextEn: sanitizeOptionalText(parsed.missionTextEn),
      missionPointsJson: (parsed.missionPointsJson ?? []).map((p) => sanitizeText(p)),
    };

    let updated;
    if (parsed.mode === 'draft') {
      const existing = await prisma.candidateProfile.findUnique({ where: { slug: 'primary' } });
      if (existing) {
        updated = await prisma.candidateProfile.update({
          where: { slug: 'primary' },
          data: {
            hasUnpublishedDraft: true,
            draftPayload: cleanData,
          },
        });
      } else {
        updated = await prisma.candidateProfile.create({
          data: {
            slug: 'primary',
            ...cleanData,
            status: 'DRAFT',
            hasUnpublishedDraft: true,
            draftPayload: cleanData,
          },
        });
      }

      await recordAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'SAVE_DRAFT',
        module: 'profile',
        recordId: updated.id,
        summary: 'Saved candidate profile draft changes',
        ipAddress: getClientIp(req),
        userAgent: req.headers.get('user-agent'),
      });
    } else {
      updated = await prisma.candidateProfile.upsert({
        where: { slug: 'primary' },
        update: {
          ...cleanData,
          status: 'PUBLISHED',
          hasUnpublishedDraft: false,
          draftPayload: undefined,
          publishedAt: new Date(),
        },
        create: {
          slug: 'primary',
          ...cleanData,
          status: 'PUBLISHED',
          hasUnpublishedDraft: false,
          publishedAt: new Date(),
        },
      });

      revalidatePublicSite();

      await recordAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'PUBLISH',
        module: 'profile',
        recordId: updated.id,
        summary: 'Published candidate profile updates to public website',
        ipAddress: getClientIp(req),
        userAgent: req.headers.get('user-agent'),
      });

      await createAdminNotification({
        type: 'CONTENT_PUBLISHED',
        title: 'Candidate Profile Published',
        message: `${user.name} published updates to the candidate profile.`,
        module: 'profile',
        recordId: updated.id,
        linkUrl: '/admin/profile',
      });
    }

    return NextResponse.json({ profile: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
