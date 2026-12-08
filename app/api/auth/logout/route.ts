import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  clearSessionCookie,
  getCurrentUser,
  revokeSessionByToken,
  SESSION_COOKIE_NAME,
} from '@/lib/auth/session';
import { getClientIp, handleApiError, verifySameOrigin } from '@/lib/auth/guards';
import { recordAuditLog } from '@/lib/audit/logger';

export async function POST(req: NextRequest) {
  try {
    if (!verifySameOrigin(req)) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
    }

    const user = await getCurrentUser();
    const rawToken = cookies().get(SESSION_COOKIE_NAME)?.value;
    if (rawToken) {
      await revokeSessionByToken(rawToken);
    }
    clearSessionCookie();

    if (user) {
      await recordAuditLog({
        userId: user.id,
        userEmail: user.email,
        action: 'LOGOUT',
        module: 'auth',
        recordId: user.id,
        summary: `Administrator ${user.email} signed out`,
        ipAddress: getClientIp(req),
        userAgent: req.headers.get('user-agent'),
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
