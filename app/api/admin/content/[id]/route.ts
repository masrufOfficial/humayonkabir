import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { contentSectionUpdateSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { createAdminNotification, recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const parsed = contentSectionUpdateSchema.parse(await req.json());
    const user = await requireApiAuth(
      req,
      parsed.mode === 'publish' ? 'content:publish' : 'content:edit'
    );

    const existing = await prisma.contentSection.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Content section not found.' }, { status: 404 });
    }

    const clean = {
      titleBn: sanitizeText(parsed.titleBn),
      titleEn: sanitizeOptionalText(parsed.titleEn),
      subtitleBn: sanitizeOptionalText(parsed.subtitleBn),
      subtitleEn: sanitizeOptionalText(parsed.subtitleEn),
      badgeBn: sanitizeOptionalText(parsed.badgeBn),
      badgeEn: sanitizeOptionalText(parsed.badgeEn),
      bodyBn: sanitizeOptionalText(parsed.bodyBn),
      bodyEn: sanitizeOptionalText(parsed.bodyEn),
      isPublished: parsed.isPublished,
    };

    let section;
    if (parsed.mode === 'draft') {
      section = await prisma.contentSection.update({
        where: { id: params.id },
        data: {
          hasUnpublishedDraft: true,
          draftJson: clean,
        },
      });
      await recordAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'SAVE_DRAFT',
        module: 'content',
        recordId: section.id,
        summary: `Saved draft for section "${section.sectionKey}"`,
        ipAddress: getClientIp(req),
        userAgent: req.headers.get('user-agent'),
      });
    } else {
      section = await prisma.contentSection.update({
        where: { id: params.id },
        data: {
          ...clean,
          hasUnpublishedDraft: false,
          draftJson: undefined,
          publishedAt: parsed.isPublished ? new Date() : null,
        },
      });
      revalidatePublicSite();
      await recordAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'PUBLISH',
        module: 'content',
        recordId: section.id,
        summary: `Published content section "${section.sectionKey}"`,
        ipAddress: getClientIp(req),
        userAgent: req.headers.get('user-agent'),
      });
      await createAdminNotification({
        type: 'CONTENT_PUBLISHED',
        title: 'Page Section Published',
        message: `${user.name} published updates to the "${section.sectionKey}" section.`,
        module: 'content',
        recordId: section.id,
        linkUrl: '/admin/content',
      });
    }

    return NextResponse.json({ section });
  } catch (err) {
    return handleApiError(err);
  }
}
