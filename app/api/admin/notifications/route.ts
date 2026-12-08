import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { handleApiError, requireApiAuth } from '@/lib/auth/guards';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'notifications:view');
    const unreadOnly = req.nextUrl.searchParams.get('unreadOnly') === 'true';

    const where = {
      OR: [{ recipientId: null }, { recipientId: user.id }],
      ...(unreadOnly ? { isRead: false } : {}),
    };

    const [items, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.notification.count({
        where: {
          OR: [{ recipientId: null }, { recipientId: user.id }],
          isRead: false,
        },
      }),
    ]);

    return NextResponse.json({ items, unreadCount });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireApiAuth(req, 'notifications:edit');
    const body = await req.json();

    if (body.markAllRead) {
      await prisma.notification.updateMany({
        where: {
          OR: [{ recipientId: null }, { recipientId: user.id }],
          isRead: false,
        },
        data: { isRead: true, readAt: new Date() },
      });
    } else if (typeof body.id === 'string') {
      await prisma.notification.updateMany({
        where: {
          id: body.id,
          OR: [{ recipientId: null }, { recipientId: user.id }],
        },
        data: { isRead: Boolean(body.isRead ?? true), readAt: body.isRead === false ? null : new Date() },
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
