'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Save, Server, Shield } from 'lucide-react';
import {
  Card,
  CardHeader,
  Button,
  Input,
  Textarea,
  Badge,
  PageHeader,
  Skeleton,
  ErrorBanner,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

interface SettingItem {
  key: string;
  value: string;
  group: string;
  description: string | null;
}

export default function SettingsPage() {
  const { notify, hasPerm } = useAdmin();
  const [settings, setSettings] = useState<SettingItem[]>([]);
  const [envInfo, setEnvInfo] = useState({
    storageProvider: 'local',
    maxUploadSizeMb: 5,
    sessionTtlHours: 24,
    nodeEnv: 'development',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load settings.');
        return;
      }
      setSettings(data.settings || []);
      if (data.environment) setEnvInfo(data.environment);
    } catch {
      setError('Failed to load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateVal = (key: string, value: string) => {
    setSettings((prev) => prev.map((s) => (s.key === key ? { ...s, value } : s)));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: settings.map((s) => ({ key: s.key, value: s.value })),
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        notify('error', d.error || 'Save failed.');
        return;
      }
      notify('success', 'System settings updated.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-80 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <PageHeader
        title="System Settings"
        description="Configure global campaign metadata, civic feedback retention policies, and inspect infrastructure posture."
        actions={
          hasPerm('settings:edit') && (
            <Button type="submit" loading={saving}>
              <Save className="w-4 h-4" /> Save Settings
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader title="Configurable Settings" subtitle="Stored in PostgreSQL SystemSetting table" />
          <div className="p-5 space-y-4">
            {settings.map((s) =>
              s.value.length > 80 || s.key.includes('notice') ? (
                <Textarea
                  key={s.key}
                  label={s.key}
                  hint={s.description || undefined}
                  rows={3}
                  value={s.value}
                  onChange={(e) => updateVal(s.key, e.target.value)}
                />
              ) : (
                <Input
                  key={s.key}
                  label={s.key}
                  hint={s.description || undefined}
                  value={s.value}
                  onChange={(e) => updateVal(s.key, e.target.value)}
                />
              )
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Runtime & Security Posture" subtitle="Read-only environment status" />
          <div className="p-5 space-y-3.5 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-[#E6E6F2] dark:border-[#26244C]">
              <span className="text-[#71748D] flex items-center gap-1.5"><Server className="w-3.5 h-3.5" /> Database</span>
              <Badge variant="brand">PostgreSQL (Supabase)</Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#E6E6F2] dark:border-[#26244C]">
              <span className="text-[#71748D]">Storage Adapter</span>
              <Badge variant="cyan">{envInfo.storageProvider.toUpperCase()}</Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#E6E6F2] dark:border-[#26244C]">
              <span className="text-[#71748D]">Max Upload Size</span>
              <span className="font-bold">{envInfo.maxUploadSizeMb} MB</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#E6E6F2] dark:border-[#26244C]">
              <span className="text-[#71748D]">Session Expiration</span>
              <span className="font-bold">{envInfo.sessionTtlHours} hours</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-[#71748D] flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-emerald-500" /> Password Hash</span>
              <Badge variant="success">Argon2id</Badge>
            </div>
          </div>
        </Card>
      </div>
    </form>
  );
}
