import React from 'react';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { AdminProvider } from '@/components/admin/AdminContext';
import { AdminShell } from '@/components/admin/layout/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const pathname = headers().get('x-pathname') || '';
  const isLoginPage = pathname === '/admin/login';

  if (isLoginPage) {
    if (user) redirect('/admin/dashboard');
    return <div className="font-admin min-h-screen bg-[#EFEFF6]">{children}</div>;
  }

  if (!user) {
    redirect('/admin/login');
  }

  return (
    <AdminProvider
      user={{
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
        roles: user.roles,
        permissions: user.permissions,
      }}
    >
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
