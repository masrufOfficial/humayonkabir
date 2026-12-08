import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { AuthenticatedUser, getCurrentUser, hasPermission } from './session';
import { PermissionCode } from '@/lib/permissions/constants';

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '127.0.0.1';
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || 'bonpara-default-salt';
  return crypto.createHmac('sha256', salt).update(ip).digest('hex').slice(0, 32);
}

export function verifySameOrigin(req: NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;

  const origin = req.headers.get('origin');
  const host = req.headers.get('host');
  if (!origin) {
    // Allow non-browser / same-origin requests without Origin header only if Sec-Fetch-Site is not cross-site
    const fetchSite = req.headers.get('sec-fetch-site');
    if (fetchSite && fetchSite === 'cross-site') return false;
    return true;
  }

  try {
    const originUrl = new URL(origin);
    if (host && originUrl.host === host) return true;
    const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (configuredAppUrl) {
      const appHost = new URL(configuredAppUrl).host;
      if (originUrl.host === appHost) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function requireApiAuth(
  req: NextRequest,
  permission?: PermissionCode
): Promise<AuthenticatedUser> {
  if (!verifySameOrigin(req)) {
    throw new AuthError('Invalid request origin (CSRF check failed).', 403);
  }

  const user = await getCurrentUser();
  if (!user) {
    throw new AuthError('Authentication required.', 401);
  }

  if (permission && !hasPermission(user, permission)) {
    throw new AuthError(`Insufficient permissions: requires ${permission}.`, 403);
  }

  return user;
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err && typeof err === 'object' && 'name' in err && err.name === 'ZodError') {
    const issues = (err as { issues?: { path: (string | number)[]; message: string }[] }).issues || [];
    return NextResponse.json(
      {
        error: 'Validation failed.',
        details: issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
      { status: 400 }
    );
  }
  if (
    err &&
    typeof err === 'object' &&
    'name' in err &&
    (err.name === 'PrismaClientInitializationError' || err.name === 'PrismaClientKnownRequestError')
  ) {
    const code = 'code' in err ? String((err as { code?: string }).code) : '';
    if (err.name === 'PrismaClientInitializationError' || code === 'P1001') {
      return NextResponse.json(
        {
          error:
            'Database is not connected yet. Add your Supabase DATABASE_URL & DIRECT_URL to .env and run "npm run db:deploy" and "npm run db:seed".',
        },
        { status: 503 }
      );
    }
    if (code === 'P2021') {
      return NextResponse.json(
        {
          error:
            'Database tables are not migrated yet. Run "npm run db:deploy" and "npm run db:seed".',
        },
        { status: 503 }
      );
    }
  }
  console.error('[API Error]', err);
  return NextResponse.json(
    { error: 'An unexpected server error occurred.' },
    { status: 500 }
  );
}
