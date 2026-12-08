import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { roleSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog } from '@/lib/audit/logger';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'roles:view');
    const [roles, permissions] = await Promise.all([
      prisma.role.findMany({
        include: {
          rolePermissions: { include: { permission: true } },
          _count: { select: { userRoles: true } },
        },
        orderBy: [{ isSystem: 'desc' }, { name: 'asc' }],
      }),
      prisma.permission.findMany({
        orderBy: [{ module: 'asc' }, { action: 'asc' }],
      }),
    ]);

    return NextResponse.json({ roles, permissions });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await requireApiAuth(req, 'roles:create');
    const parsed = roleSchema.parse(await req.json());

    const role = await prisma.role.create({
      data: {
        name: parsed.name,
        displayName: sanitizeText(parsed.displayName),
        description: sanitizeOptionalText(parsed.description),
        isSystem: false,
        rolePermissions: {
          create: parsed.permissionIds.map((permissionId) => ({ permissionId })),
        },
      },
      include: {
        rolePermissions: { include: { permission: true } },
        _count: { select: { userRoles: true } },
      },
    });

    await recordAuditLog({
      userId: actor.id,
      userEmail: actor.email,
      action: 'CREATE',
      module: 'roles',
      recordId: role.id,
      summary: `Created role "${role.name}" with ${parsed.permissionIds.length} permission(s)`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ role }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
