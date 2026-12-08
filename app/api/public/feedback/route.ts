import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { publicFeedbackSchema } from '@/lib/validation/schemas';
import { getClientIp, handleApiError, hashIp, verifySameOrigin } from '@/lib/auth/guards';
import { checkRateLimit } from '@/lib/utils/rate-limit';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { createAdminNotification } from '@/lib/audit/logger';

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const ip = getClientIp(req);
    const rate = checkRateLimit({
      key: `public-feedback:${ip}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: 'অতিরিক্ত অনুরোধ পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
      );
    }

    const enabledSetting = await prisma.systemSetting.findUnique({
      where: { key: 'public_feedback_enabled' },
    });
    if (enabledSetting && enabledSetting.value === 'false') {
      return NextResponse.json(
        { error: 'নাগরিক মতামত গ্রহণ সাময়িকভাবে বন্ধ রয়েছে।' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = publicFeedbackSchema.parse(body);

    let wardId: string | null = null;
    if (parsed.wardNumber) {
      const ward = await prisma.ward.findUnique({
        where: { wardNumber: parsed.wardNumber },
      });
      wardId = ward?.id ?? null;
    }

    const retentionSetting = await prisma.systemSetting.findUnique({
      where: { key: 'feedback_retention_days' },
    });
    const retentionDays = Number(
      retentionSetting?.value || process.env.FEEDBACK_RETENTION_DAYS || '180'
    );
    const retentionDeleteAt = new Date(
      Date.now() + Math.max(30, retentionDays) * 24 * 60 * 60 * 1000
    );

    const record = await prisma.civicFeedback.create({
      data: {
        citizenName: sanitizeText(parsed.citizenName),
        wardId,
        areaText: sanitizeText(parsed.areaText),
        contactInfo: sanitizeOptionalText(parsed.contactInfo),
        topic: sanitizeText(parsed.topic),
        category: sanitizeText(parsed.topic),
        message: sanitizeText(parsed.message),
        consentGiven: true,
        retentionDeleteAt,
        ipHash: hashIp(ip),
      },
      select: {
        id: true,
        createdAt: true,
      },
    });

    await createAdminNotification({
      type: 'FEEDBACK_NEW',
      title: 'New Civic Feedback Received',
      message: `${sanitizeText(parsed.citizenName)} (${sanitizeText(parsed.areaText)}) submitted feedback on "${sanitizeText(parsed.topic)}".`,
      module: 'feedback',
      recordId: record.id,
      linkUrl: `/admin/feedback?selected=${record.id}`,
    });

    return NextResponse.json(
      {
        success: true,
        referenceId: record.id.slice(-8).toUpperCase(),
        submittedAt: record.createdAt,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
