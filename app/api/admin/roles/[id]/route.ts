import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { roleSchema } from '@/lib/validation/schemas';
import { sanitizeOptionalText, sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const actor = await requireApiAuth(req, 'roles:edit');
    const parsed = roleSchema.partial().parse(await req.json());

    const existing = await prisma.role.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Role not found.' }, { status: 404 });
    }
    if (existing.name === 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'SUPER_ADMIN always retains full system permissions.' },
        { status: 400 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.permissionIds) {
        await tx.rolePermission.deleteMany({ where: { roleId: params.id } });
        await tx.rolePermission.createMany({
          data: parsed.permissionIds.map((permissionId) => ({
            roleId: params.id,
            permissionId,
          })),
        });
      }

      return tx.role.update({
        where: { id: params.id },
        data: {
          displayName: parsed.displayName ? sanitizeText(parsed.displayName) : existing.displayName,
          description:
            parsed.description !== undefined
              ? sanitizeOptionalText(parsed.description)
              : existing.description,
        },
        include: {
          rolePermissions: { include: { permission: true } },
          _count: { select: { userRoles: true } },
        },
      });
    });

    await recordAuditLog({
      userId: actor.id,
      userEmail: actor.email,
      action: 'UPDATE',
      module: 'roles',
      recordId: updated.id,
      summary: `Updated permissions for role "${updated.name}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ role: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const actor = await requireApiAuth(req, 'roles:delete');
    const existing = await prisma.role.findUnique({
      where: { id: params.id },
      include: { _count: { select: { userRoles: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Role not found.' }, { status: 404 });
    }
    if (existing.isSystem) {
      return NextResponse.json({ error: 'System roles cannot be deleted.' }, { status: 400 });
    }
    if (existing._count.userRoles > 0) {
      return NextResponse.json(
        { error: 'Reassign users from this role before deleting it.' },
        { status: 409 }
      );
    }

    await prisma.role.delete({ where: { id: params.id } });
    await recordAuditLog({
      userId: actor.id,
      userEmail: actor.email,
      action: 'DELETE',
      module: 'roles',
      recordId: params.id,
      summary: `Deleted custom role "${existing.name}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
