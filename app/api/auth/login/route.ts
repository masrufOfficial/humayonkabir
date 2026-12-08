import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { loginSchema } from '@/lib/validation/schemas';
import { verifyPassword } from '@/lib/auth/password';
import { createSession, setSessionCookie } from '@/lib/auth/session';
import { getClientIp, handleApiError, verifySameOrigin } from '@/lib/auth/guards';
import { checkRateLimit } from '@/lib/utils/rate-limit';
import { recordAuditLog } from '@/lib/audit/logger';

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const ip = getClientIp(req);
    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const email = parsed.email.toLowerCase();

    const rate = checkRateLimit({
      key: `login:${ip}:${email}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Please retry in ${rate.retryAfterSec} seconds.` },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) {
      await recordAuditLog({
        userEmail: email,
        action: 'LOGIN_FAILED',
        module: 'auth',
        summary: `Failed login attempt for ${email}`,
        ipAddress: ip,
        userAgent: req.headers.get('user-agent'),
      });
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.password, user.passwordHash);
    if (!valid) {
      await recordAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'LOGIN_FAILED',
        module: 'auth',
        recordId: user.id,
        summary: `Invalid password provided for ${user.email}`,
        ipAddress: ip,
        userAgent: req.headers.get('user-agent'),
      });
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const { rawToken, expiresAt } = await createSession({
      userId: user.id,
      ipAddress: ip,
      userAgent: req.headers.get('user-agent'),
    });
    setSessionCookie(rawToken, expiresAt);

    const roles = user.userRoles.map((ur) => ur.role.name);
    const permissions = Array.from(
      new Set(
        user.userRoles.flatMap((ur) =>
          ur.role.rolePermissions.map((rp) => rp.permission.code)
        )
      )
    );

    await recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'LOGIN_SUCCESS',
      module: 'auth',
      recordId: user.id,
      summary: `Administrator ${user.email} signed in`,
      ipAddress: ip,
      userAgent: req.headers.get('user-agent'),
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        roles,
        permissions,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
