'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  PageHeader,
  Skeleton,
  EmptyState,
  ErrorBanner,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

interface NotificationItem {
  id: string;
  type: 'FEEDBACK_NEW' | 'CONTENT_PUBLISHED' | 'ADMIN_ACTION' | 'SYSTEM_WARNING';
  title: string;
  message: string;
  linkUrl: string | null;
  isRead: boolean;
  createdAt: string;
}

const TYPE_VARIANT: Record<string, 'danger' | 'success' | 'brand' | 'warning'> = {
  FEEDBACK_NEW: 'danger',
  CONTENT_PUBLISHED: 'success',
  ADMIN_ACTION: 'brand',
  SYSTEM_WARNING: 'warning',
};

export default function NotificationsPage() {
  const { notify, refreshUnreadCount } = useAdmin();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/notifications', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load notifications.');
        return;
      }
      setItems(data.items || []);
    } catch {
      setError('Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await refreshUnreadCount();
    notify('success', 'All notifications marked as read.');
  };

  const toggleRead = async (item: NotificationItem) => {
    await fetch('/api/admin/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, isRead: !item.isRead }),
    });
    setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: !n.isRead } : n)));
    await refreshUnreadCount();
  };

  if (loading) return <Skeleton className="h-80 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications Center"
        description="Stay informed on new civic feedback, published updates, administrative changes, and system alerts."
        actions={
          <Button variant="outline" onClick={markAllRead}>
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </Button>
        }
      />

      <Card className="divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
        {items.length === 0 ? (
          <EmptyState title="All caught up!" description="No notifications have been generated yet." />
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                !n.isRead ? 'bg-[#5969FF]/5' : ''
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-full bg-[#E5E8FF] dark:bg-[#242849] text-[#5969FF] flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-[#3D405C] dark:text-white">{n.title}</h4>
                    <Badge variant={TYPE_VARIANT[n.type]}>{n.type.replace('_', ' ')}</Badge>
                    {!n.isRead && <Badge variant="brand">Unread</Badge>}
                  </div>
                  <p className="text-xs text-[#71748D] dark:text-slate-300 mt-1">{n.message}</p>
                  <p className="text-[11px] text-[#9FA2B8] mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.linkUrl && (
                  <Link href={n.linkUrl}>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-3.5 h-3.5" /> Open
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" size="sm" onClick={() => toggleRead(n)}>
                  {n.isRead ? 'Mark Unread' : 'Mark Read'}
                </Button>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
