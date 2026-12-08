import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { userCreateSchema } from '@/lib/validation/schemas';
import { hashPassword, validatePasswordStrength } from '@/lib/auth/password';
import { sanitizeText } from '@/lib/utils/sanitize';
import { createAdminNotification, recordAuditLog } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'users:view');
    const [users, roles] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          email: true,
          name: true,
          avatarUrl: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          userRoles: {
            include: {
              role: { select: { id: true, name: true, displayName: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.role.findMany({
        select: { id: true, name: true, displayName: true, isSystem: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    return NextResponse.json({ users, roles });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireApiAuth(req, 'users:create');
    const parsed = userCreateSchema.parse(await req.json());

    const strengthErr = validatePasswordStrength(parsed.password);
    if (strengthErr) {
      return NextResponse.json({ error: strengthErr }, { status: 400 });
    }

    const email = parsed.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.password);
    const created = await prisma.user.create({
      data: {
        email,
        name: sanitizeText(parsed.name),
        passwordHash,
        isActive: parsed.isActive,
        userRoles: {
          create: parsed.roleIds.map((roleId) => ({ roleId })),
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        createdAt: true,
        userRoles: {
          include: { role: { select: { id: true, name: true, displayName: true } } },
        },
      },
    });

    await recordAuditLog({
      userId: actor.id,
      userEmail: actor.email,
      action: 'CREATE',
      module: 'users',
      recordId: created.id,
      summary: `Created admin user "${created.email}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    await createAdminNotification({
      type: 'ADMIN_ACTION',
      title: 'New Administrator Added',
      message: `${actor.name} created admin account for ${created.email}.`,
      module: 'users',
      recordId: created.id,
      linkUrl: '/admin/users',
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
