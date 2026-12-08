import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { getStorageAdapter, validateImageUpload } from '@/lib/storage/adapter';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'media:edit');
    const existing = await prisma.media.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
    }

    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file');
      if (!(file instanceof File)) {
        return NextResponse.json({ error: 'Replacement file required.' }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const check = validateImageUpload(buffer, file.type);
      if (!check.valid || !check.mimeType) {
        return NextResponse.json({ error: check.error || 'Invalid file.' }, { status: 400 });
      }

      const storage = getStorageAdapter();
      const stored = await storage.save({
        buffer,
        originalName: file.name,
        mimeType: check.mimeType,
        folder: existing.category,
      });

      const oldKey = existing.storageKey;
      const updated = await prisma.media.update({
        where: { id: params.id },
        data: {
          fileName: stored.fileName,
          originalName: sanitizeText(file.name) || stored.fileName,
          url: stored.url,
          storageKey: stored.storageKey,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
        },
      });

      await storage.delete(oldKey);
      revalidatePublicSite();

      await recordAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'REPLACE_FILE',
        module: 'media',
        recordId: updated.id,
        summary: `Replaced media file "${existing.originalName}" with "${updated.originalName}"`,
        ipAddress: getClientIp(req),
        userAgent: req.headers.get('user-agent'),
      });

      return NextResponse.json({ item: updated });
    }

    const body = await req.json();
    const updated = await prisma.media.update({
      where: { id: params.id },
      data: {
        altTextBn: sanitizeOptionalText(body.altTextBn),
        altTextEn: sanitizeOptionalText(body.altTextEn),
        category: body.category ? sanitizeText(String(body.category)) : existing.category,
      },
    });

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE_METADATA',
      module: 'media',
      recordId: updated.id,
      summary: `Updated media metadata for "${updated.originalName}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireApiAuth(req, 'media:delete');
    const existing = await prisma.media.findUnique({
      where: { id: params.id },
      include: {
        _count: {
          select: {
            heroProfiles: true,
            formalProfiles: true,
            developmentItems: true,
            activities: true,
            galleryItems: true,
            wards: true,
          },
        },
      },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
    }

    const totalUsage =
      existing._count.heroProfiles +
      existing._count.formalProfiles +
      existing._count.developmentItems +
      existing._count.activities +
      existing._count.galleryItems +
      existing._count.wards;

    if (totalUsage > 0) {
      return NextResponse.json(
        {
          error: `This file is currently used in ${totalUsage} place(s). Remove its references before deleting.`,
        },
        { status: 409 }
      );
    }

    await prisma.media.delete({ where: { id: params.id } });
    const storage = getStorageAdapter();
    await storage.delete(existing.storageKey);

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'DELETE',
      module: 'media',
      recordId: params.id,
      summary: `Deleted unused media file "${existing.originalName}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
