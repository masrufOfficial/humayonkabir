import { revalidatePath, revalidateTag } from 'next/cache';
import { NotificationType, Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';

export async function recordAuditLog(params: {
  userId?: string | null;
  userEmail?: string | null;
  action: string;
  module: string;
  recordId?: string | null;
  summary: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        userEmail: params.userEmail ?? null,
        action: params.action,
        module: params.module,
        recordId: params.recordId ?? null,
        summary: params.summary,
        metadata: params.metadata ?? undefined,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent ? params.userAgent.slice(0, 400) : null,
      },
    });
  } catch (err) {
    console.error('[AuditLog] Failed to write audit log:', err);
  }
}

export async function createAdminNotification(params: {
  recipientId?: string | null;
  type: NotificationType;
  title: string;
  message: string;
  module?: string;
  recordId?: string;
  linkUrl?: string;
}): Promise<void> {
  try {
    await prisma.notification.create({
      data: {
        recipientId: params.recipientId ?? null,
        type: params.type,
        title: params.title,
        message: params.message,
        module: params.module ?? null,
        recordId: params.recordId ?? null,
        linkUrl: params.linkUrl ?? null,
      },
    });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', err);
  }
}

export function revalidatePublicSite(): void {
  try {
    revalidateTag('public-site');
    revalidatePath('/');
  } catch {
    // Ignore outside request context
  }
}
