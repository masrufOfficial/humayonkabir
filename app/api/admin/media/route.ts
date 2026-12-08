import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { getStorageAdapter, validateImageUpload } from '@/lib/storage/adapter';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'media:view');
    const sp = req.nextUrl.searchParams;
    const search = (sp.get('search') || '').trim();
    const category = (sp.get('category') || '').trim();

    const where: Prisma.MediaWhereInput = {};
    if (category && category !== 'all') where.category = category;
    if (search) {
      where.OR = [
        { originalName: { contains: search, mode: 'insensitive' } },
        { altTextBn: { contains: search, mode: 'insensitive' } },
        { altTextEn: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    const items = await prisma.media.findMany({
      where,
      include: {
        uploadedBy: { select: { name: true, email: true } },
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
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ items });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'media:create');
    const formData = await req.formData();
    const files = formData.getAll('files').filter((f): f is File => f instanceof File);
    const singleFile = formData.get('file');
    if (singleFile instanceof File) files.push(singleFile);

    if (files.length === 0) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }
    if (files.length > 10) {
      return NextResponse.json({ error: 'Maximum 10 files per upload batch.' }, { status: 400 });
    }

    const category = sanitizeText(String(formData.get('category') || 'general')) || 'general';
    const altTextBn = sanitizeOptionalText(formData.get('altTextBn')?.toString());
    const altTextEn = sanitizeOptionalText(formData.get('altTextEn')?.toString());

    const storage = getStorageAdapter();
    const created = [];

    for (const file of files) {
      const arrayBuf = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const check = validateImageUpload(buffer, file.type);
      if (!check.valid || !check.mimeType) {
        return NextResponse.json(
          { error: `${file.name}: ${check.error || 'Invalid file.'}` },
          { status: 400 }
        );
      }

      const stored = await storage.save({
        buffer,
        originalName: file.name,
        mimeType: check.mimeType,
        folder: category,
      });

      const media = await prisma.media.create({
        data: {
          fileName: stored.fileName,
          originalName: sanitizeText(file.name) || stored.fileName,
          url: stored.url,
          storageKey: stored.storageKey,
          storageProvider: stored.storageProvider,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          altTextBn: altTextBn ?? sanitizeText(file.name),
          altTextEn: altTextEn ?? sanitizeText(file.name),
          category,
          uploadedById: user.id,
        },
      });
      created.push(media);
    }

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPLOAD',
      module: 'media',
      recordId: created[0]?.id,
      summary: `Uploaded ${created.length} media file(s) to "${category}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ items: created, item: created[0] }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
