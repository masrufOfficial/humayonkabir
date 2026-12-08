import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getClientIp, handleApiError, requireApiAuth } from '@/lib/auth/guards';
import { userUpdateSchema } from '@/lib/validation/schemas';
import { hashPassword, validatePasswordStrength } from '@/lib/auth/password';
import { sanitizeText } from '@/lib/utils/sanitize';
import { recordAuditLog } from '@/lib/audit/logger';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const actor = await requireApiAuth(req, 'users:edit');
    const parsed = userUpdateSchema.parse(await req.json());

    const existing = await prisma.user.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    if (actor.id === params.id && parsed.isActive === false) {
      return NextResponse.json(
        { error: 'You cannot deactivate your own active session account.' },
        { status: 400 }
      );
    }

    let passwordHash: string | undefined;
    if (parsed.password) {
      const strengthErr = validatePasswordStrength(parsed.password);
      if (strengthErr) {
        return NextResponse.json({ error: strengthErr }, { status: 400 });
      }
      passwordHash = await hashPassword(parsed.password);
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (parsed.roleIds) {
        await tx.userRole.deleteMany({ where: { userId: params.id } });
        await tx.userRole.createMany({
          data: parsed.roleIds.map((roleId) => ({ userId: params.id, roleId })),
        });
      }

      if (parsed.isActive === false) {
        await tx.session.updateMany({
          where: { userId: params.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      return tx.user.update({
        where: { id: params.id },
        data: {
          name: parsed.name ? sanitizeText(parsed.name) : existing.name,
          isActive: parsed.isActive ?? existing.isActive,
          ...(passwordHash ? { passwordHash } : {}),
        },
        select: {
          id: true,
          email: true,
          name: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          userRoles: {
            include: { role: { select: { id: true, name: true, displayName: true } } },
          },
        },
      });
    });

    await recordAuditLog({
      userId: actor.id,
      userEmail: actor.email,
      action: 'UPDATE',
      module: 'users',
      recordId: updated.id,
      summary: `Updated admin account "${updated.email}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const actor = await requireApiAuth(req, 'users:delete');
    if (actor.id === params.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own administrator account.' },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    await prisma.user.delete({ where: { id: params.id } });
    await recordAuditLog({
      userId: actor.id,
      userEmail: actor.email,
      action: 'DELETE',
      module: 'users',
      recordId: params.id,
      summary: `Deleted admin account "${existing.email}"`,
      ipAddress: getClientIp(req),
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
