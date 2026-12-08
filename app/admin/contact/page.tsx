'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Save, Phone, Globe } from 'lucide-react';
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

export default function ContactAdminPage() {
  const { notify, hasPerm } = useAdmin();
  const [form, setForm] = useState({
    candidateNameBn: '',
    candidateNameEn: '',
    officeTitleBn: '',
    officeTitleEn: '',
    officeSubtitleBn: '',
    officeAddressBn: '',
    officeAddressEn: '',
    officeHoursBn: '',
    officeInfoBn: '',
    phone: '',
    phoneDisplay: '',
    emergencyHotline: '',
    email: '',
    whatsapp: '',
    googleMapsUrl: '',
    facebookUrl: '',
    youtubeUrl: '',
    twitterUrl: '',
    instagramUrl: '',
    isPublished: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/contact', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load contact info.');
        return;
      }
      if (data.contact) {
        const c = data.contact;
        setForm({
          candidateNameBn: c.candidateNameBn || '',
          candidateNameEn: c.candidateNameEn || '',
          officeTitleBn: c.officeTitleBn || '',
          officeTitleEn: c.officeTitleEn || '',
          officeSubtitleBn: c.officeSubtitleBn || '',
          officeAddressBn: c.officeAddressBn || '',
          officeAddressEn: c.officeAddressEn || '',
          officeHoursBn: c.officeHoursBn || '',
          officeInfoBn: c.officeInfoBn || '',
          phone: c.phone || '',
          phoneDisplay: c.phoneDisplay || '',
          emergencyHotline: c.emergencyHotline || '',
          email: c.email || '',
          whatsapp: c.whatsapp || '',
          googleMapsUrl: c.googleMapsUrl || '',
          facebookUrl: c.facebookUrl || '',
          youtubeUrl: c.youtubeUrl || '',
          twitterUrl: c.twitterUrl || '',
          instagramUrl: c.instagramUrl || '',
          isPublished: Boolean(c.isPublished),
        });
      }
      setDirty(false);
    } catch {
      setError('Failed to load contact settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (k: keyof typeof form, v: string | boolean) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    setDirty(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/contact', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.details?.[0]?.message || data.error || 'Validation failed.');
        return;
      }
      setDirty(false);
      notify('success', 'Contact and hotline information published to public website.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PageHeader
        title="Contact & Emergency Information"
        description="Manage campaign office address, hotline numbers, Google Maps directions, and verified social media URLs."
        actions={
          <>
            {dirty && <Badge variant="warning">Unsaved Changes</Badge>}
            {hasPerm('contact:edit') && (
              <Button type="submit" loading={saving}>
                <Save className="w-4 h-4" /> Save & Publish
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Campaign Office Details" subtitle="Displayed in the public Contact section" />
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Candidate Name (Bengali)" required value={form.candidateNameBn} onChange={(e) => setField('candidateNameBn', e.target.value)} />
              <Input label="Candidate Name (English)" value={form.candidateNameEn} onChange={(e) => setField('candidateNameEn', e.target.value)} />
              <Input label="Office Title (Bengali)" required value={form.officeTitleBn} onChange={(e) => setField('officeTitleBn', e.target.value)} />
              <Input label="Office Subtitle (Bengali)" value={form.officeSubtitleBn} onChange={(e) => setField('officeSubtitleBn', e.target.value)} />
            </div>
            <Textarea label="Office Address (Bengali)" rows={2} required value={form.officeAddressBn} onChange={(e) => setField('officeAddressBn', e.target.value)} />
            <Textarea label="Office Address (English)" rows={2} value={form.officeAddressEn} onChange={(e) => setField('officeAddressEn', e.target.value)} />
            <Input label="Visiting / Office Hours (Bengali)" value={form.officeHoursBn} onChange={(e) => setField('officeHoursBn', e.target.value)} />
            <Textarea label="Office Intro Note (Bengali)" rows={2} value={form.officeInfoBn} onChange={(e) => setField('officeInfoBn', e.target.value)} />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Phone, Emergency Hotline & Email" subtitle="Validated telephone and email formats" />
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Primary Phone (dialable)"
                required
                placeholder="+8801712345678"
                value={form.phone}
                onChange={(e) => setField('phone', e.target.value)}
              />
              <Input
                label="Phone Display (Bengali)"
                required
                placeholder="+৮৮০১৭১২-৩৪৫৬৭৮"
                value={form.phoneDisplay}
                onChange={(e) => setField('phoneDisplay', e.target.value)}
              />
              <Input
                label="Emergency Hotline"
                placeholder="+8801712345678"
                value={form.emergencyHotline}
                onChange={(e) => setField('emergencyHotline', e.target.value)}
              />
              <Input
                label="WhatsApp Number (digits)"
                placeholder="8801712345678"
                value={form.whatsapp}
                onChange={(e) => setField('whatsapp', e.target.value)}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Public Email Address"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Google Maps & Social Media Links" subtitle="Must start with https://" />
            <div className="p-5 space-y-3.5">
              <Input
                label="Google Maps Directions URL"
                type="url"
                placeholder="https://maps.google.com/?q=Bonpara+Pourashava"
                value={form.googleMapsUrl}
                onChange={(e) => setField('googleMapsUrl', e.target.value)}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <Input label="Facebook Page URL" type="url" value={form.facebookUrl} onChange={(e) => setField('facebookUrl', e.target.value)} />
                <Input label="YouTube Channel URL" type="url" value={form.youtubeUrl} onChange={(e) => setField('youtubeUrl', e.target.value)} />
                <Input label="X / Twitter URL (Optional)" type="url" value={form.twitterUrl} onChange={(e) => setField('twitterUrl', e.target.value)} />
                <Input label="Instagram URL (Optional)" type="url" value={form.instagramUrl} onChange={(e) => setField('instagramUrl', e.target.value)} />
              </div>
              <div className="pt-2 flex items-center gap-4 text-xs text-[#71748D]">
                <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-[#5969FF]" /> Phone validated</span>
                <span className="inline-flex items-center gap-1"><Globe className="w-3.5 h-3.5 text-[#25D5F2]" /> URLs strictly checked</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
