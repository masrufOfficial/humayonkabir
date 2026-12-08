import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { hasPermission } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'dashboard:view');
    const q = (req.nextUrl.searchParams.get('q') || '').trim();
    if (q.length < 2) {
      return NextResponse.json({ results: [] });
    }

    const results: { type: string; title: string; subtitle: string; href: string }[] = [];

    if (hasPermission(user, 'priorities:view')) {
      const priorities = await prisma.developmentPriority.findMany({
        where: {
          OR: [
            { titleBn: { contains: q, mode: 'insensitive' } },
            { titleEn: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 4,
      });
      for (const p of priorities) {
        results.push({
          type: 'Priority',
          title: p.titleBn,
          subtitle: p.titleEn || p.slug,
          href: '/admin/priorities',
        });
      }
    }

    if (hasPermission(user, 'activities:view')) {
      const activities = await prisma.activity.findMany({
        where: {
          OR: [
            { titleBn: { contains: q, mode: 'insensitive' } },
            { locationBn: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 4,
      });
      for (const a of activities) {
        results.push({
          type: 'Activity',
          title: a.titleBn,
          subtitle: a.locationBn,
          href: '/admin/activities',
        });
      }
    }

    if (hasPermission(user, 'wards:view')) {
      const wards = await prisma.ward.findMany({
        where: {
          OR: [
            { nameBn: { contains: q, mode: 'insensitive' } },
            { nameEn: { contains: q, mode: 'insensitive' } },
            { descriptionBn: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 4,
      });
      for (const w of wards) {
        results.push({
          type: 'Ward',
          title: `${w.nameEn} — ${w.nameBn}`,
          subtitle: w.isPublished ? 'Published' : 'Unpublished',
          href: '/admin/wards',
        });
      }
    }

    if (hasPermission(user, 'feedback:view')) {
      const feedback = await prisma.civicFeedback.findMany({
        where: {
          OR: [
            { citizenName: { contains: q, mode: 'insensitive' } },
            { topic: { contains: q, mode: 'insensitive' } },
            { areaText: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: 4,
      });
      for (const f of feedback) {
        results.push({
          type: 'Feedback',
          title: f.topic,
          subtitle: `${f.citizenName} • ${f.areaText}`,
          href: `/admin/feedback?selected=${f.id}`,
        });
      }
    }

    return NextResponse.json({ results });
  } catch (err) {
    return handleApiError(err);
  }
}
