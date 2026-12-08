import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { handleApiError, requireApiAuth } from '@/lib/auth/guards';

export const dynamic = 'force-dynamic';

// Audit logs are strictly read-only via API to protect against tampering.
export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'audit:view');

    const sp = req.nextUrl.searchParams;
    const search = (sp.get('search') || '').trim();
    const mod = (sp.get('module') || '').trim();
    const page = Math.max(1, Number(sp.get('page') || '1'));
    const limit = Math.min(100, Math.max(10, Number(sp.get('limit') || '25')));

    const where: Prisma.AuditLogWhereInput = {};
    if (mod && mod !== 'all') where.module = mod;
    if (search) {
      where.OR = [
        { summary: { contains: search, mode: 'insensitive' } },
        { action: { contains: search, mode: 'insensitive' } },
        { userEmail: { contains: search, mode: 'insensitive' } },
        { recordId: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
