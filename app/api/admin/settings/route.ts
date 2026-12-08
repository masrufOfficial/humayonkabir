import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { systemSettingsUpdateSchema } from '@/lib/validation/schemas';
import { sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog, revalidatePublicSite } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'settings:view');
    const settings = await prisma.systemSetting.findMany({
      orderBy: [{ group: 'asc' }, { key: 'asc' }],
    });
    return NextResponse.json({
      settings,
      environment: {
        storageProvider: process.env.STORAGE_PROVIDER || 'local',
        maxUploadSizeMb: Number(process.env.MAX_UPLOAD_SIZE_MB || '5'),
        sessionTtlHours: Number(process.env.SESSION_TTL_HOURS || '24'),
        nodeEnv: process.env.NODE_ENV || 'development',
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'settings:edit');
    const parsed = systemSettingsUpdateSchema.parse(await req.json());

    await prisma.$transaction(
      parsed.settings.map((s) =>
        prisma.systemSetting.upsert({
          where: { key: s.key },
          update: { value: sanitizeText(s.value) },
          create: { key: s.key, value: sanitizeText(s.value), group: 'general' },
        })
      )
    );

    revalidatePublicSite();
    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'UPDATE',
      module: 'settings',
      summary: `Updated ${parsed.settings.length} system setting(s)`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    const settings = await prisma.systemSetting.findMany({
      orderBy: [{ group: 'asc' }, { key: 'asc' }],
    });
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
