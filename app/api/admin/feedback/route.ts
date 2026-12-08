import { NextRequest, NextResponse } from 'next/server';
import { FeedbackStatus, Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { handleApiError, requireApiAuth } from '@/lib/auth/guards';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'feedback:view');

    const sp = req.nextUrl.searchParams;
    const search = (sp.get('search') || '').trim();
    const status = sp.get('status') as FeedbackStatus | null;
    const wardId = sp.get('wardId') || undefined;
    const topic = sp.get('topic') || undefined;
    const fromDate = sp.get('from') || undefined;
    const toDate = sp.get('to') || undefined;
    const page = Math.max(1, Number(sp.get('page') || '1'));
    const limit = Math.min(50, Math.max(5, Number(sp.get('limit') || '15')));

    const where: Prisma.CivicFeedbackWhereInput = {};
    if (status && ['NEW', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'].includes(status)) {
      where.status = status;
    }
    if (wardId) where.wardId = wardId;
    if (topic) where.topic = topic;
    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        where.createdAt.lte = end;
      }
    }
    if (search) {
      where.OR = [
        { citizenName: { contains: search, mode: 'insensitive' } },
        { areaText: { contains: search, mode: 'insensitive' } },
        { topic: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total, wards] = await Promise.all([
      prisma.civicFeedback.findMany({
        where,
        include: {
          ward: { select: { id: true, wardNumber: true, nameBn: true, nameEn: true } },
          _count: { select: { notes: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.civicFeedback.count({ where }),
      prisma.ward.findMany({
        orderBy: { wardNumber: 'asc' },
        select: { id: true, wardNumber: true, nameBn: true, nameEn: true },
      }),
    ]);

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      wards,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
