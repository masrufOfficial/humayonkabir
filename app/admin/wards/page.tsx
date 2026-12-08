'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { MapPin, Pencil, Image as ImageIcon, MessageSquareText } from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Textarea,
  Badge,
  PageHeader,
  Modal,
  Skeleton,
  ErrorBanner,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';
import { MediaPickerModal, MediaAsset } from '@/components/admin/shared/MediaPickerModal';

interface WardRecord {
  id: string;
  wardNumber: number;
  nameBn: string;
  nameEn: string;
  descriptionBn: string | null;
  descriptionEn: string | null;
  infoBn: string | null;
  infoEn: string | null;
  publicServicesBn: string | null;
  publicServicesEn: string | null;
  imageId: string | null;
  image: { id: string; url: string } | null;
  isPublished: boolean;
  _count: { feedbackSubmissions: number };
}

export default function WardsPage() {
  const { notify, hasPerm } = useAdmin();
  const [wards, setWards] = useState<WardRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<WardRecord | null>(null);
  const [form, setForm] = useState({
    nameBn: '',
    nameEn: '',
    descriptionBn: '',
    descriptionEn: '',
    infoBn: '',
    infoEn: '',
    publicServicesBn: '',
    publicServicesEn: '',
    imageId: null as string | null,
    imageUrl: '',
    isPublished: true,
  });
  const [saving, setSaving] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/wards', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load wards.');
        return;
      }
      setWards(data.wards || []);
    } catch {
      setError('Failed to load wards.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = (w: WardRecord) => {
    setEditing(w);
    setForm({
      nameBn: w.nameBn,
      nameEn: w.nameEn,
      descriptionBn: w.descriptionBn || '',
      descriptionEn: w.descriptionEn || '',
      infoBn: w.infoBn || '',
      infoEn: w.infoEn || '',
      publicServicesBn: w.publicServicesBn || '',
      publicServicesEn: w.publicServicesEn || '',
      imageId: w.imageId,
      imageUrl: w.image?.url || '',
      isPublished: w.isPublished,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/wards/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nameBn: form.nameBn,
          nameEn: form.nameEn,
          descriptionBn: form.descriptionBn || null,
          descriptionEn: form.descriptionEn || null,
          infoBn: form.infoBn || null,
          infoEn: form.infoEn || null,
          publicServicesBn: form.publicServicesBn || null,
          publicServicesEn: form.publicServicesEn || null,
          imageId: form.imageId,
          isPublished: form.isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to update ward.');
        return;
      }
      notify('success', `${editing.nameEn} updated and synced to public website.`);
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ward Management (Wards 01–09)"
        description="Manage published information, public service notices, and ward photographs for all 9 wards of Bonpara Pourashava."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {wards.map((w) => (
          <Card key={w.id} className="overflow-hidden flex flex-col justify-between">
            <div>
              {w.image?.url && (
                <div className="aspect-[16/8] bg-[#EFEFF6] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={w.image.url} alt={w.nameEn} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-lg bg-[#E5E8FF] dark:bg-[#5969FF]/20 text-[#5969FF] font-extrabold text-sm flex items-center justify-center">
                      {String(w.wardNumber).padStart(2, '0')}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-[#3D405C] dark:text-white">{w.nameBn}</h3>
                      <p className="text-xs text-[#71748D]">{w.nameEn}</p>
                    </div>
                  </div>
                  <Badge variant={w.isPublished ? 'success' : 'default'}>
                    {w.isPublished ? 'Published' : 'Hidden'}
                  </Badge>
                </div>

                <p className="text-xs text-[#71748D] dark:text-slate-300 leading-relaxed line-clamp-3">
                  {w.descriptionBn || 'No ward description set yet.'}
                </p>

                {w.publicServicesBn && (
                  <p className="text-[11px] text-[#5969FF] mt-2 line-clamp-2">
                    <MapPin className="w-3 h-3 inline mr-1" />
                    {w.publicServicesBn}
                  </p>
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between">
              <span className="text-xs text-[#71748D] inline-flex items-center gap-1.5">
                <MessageSquareText className="w-3.5 h-3.5 text-[#FF407B]" />
                {w._count.feedbackSubmissions} feedback
              </span>
              {hasPerm('wards:edit') && (
                <Button variant="outline" size="sm" onClick={() => openEdit(w)}>
                  <Pencil className="w-3.5 h-3.5" /> Edit Ward
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit ${editing.nameEn} (${editing.nameBn})` : ''}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Ward Name (Bengali)" required value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} />
            <Input label="Ward Name (English)" required value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
          </div>
          <Textarea label="Ward Description (Bengali)" rows={3} value={form.descriptionBn} onChange={(e) => setForm({ ...form, descriptionBn: e.target.value })} />
          <Textarea label="Ward Description (English)" rows={2} value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} />
          <Textarea label="Ward Information & Notices (Bengali)" rows={2} value={form.infoBn} onChange={(e) => setForm({ ...form, infoBn: e.target.value })} />
          <Textarea label="Public Services Information (Bengali)" rows={2} value={form.publicServicesBn} onChange={(e) => setForm({ ...form, publicServicesBn: e.target.value })} />

          <div className="flex items-center justify-between p-3 rounded-lg border border-[#E6E6F2] dark:border-[#26244C]">
            <div className="flex items-center gap-3">
              {form.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={form.imageUrl} alt="" className="w-12 h-12 rounded object-cover" />
              ) : (
                <div className="w-12 h-12 rounded bg-[#EFEFF6] flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-[#71748D]" />
                </div>
              )}
              <span className="text-xs font-medium">{form.imageUrl || 'No ward photograph selected'}</span>
            </div>
            <div className="flex gap-2">
              {form.imageId && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ ...form, imageId: null, imageUrl: '' })}>
                  Remove
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
                Select Photo
              </Button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
            Publish ward information on public website
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E6E6F2] dark:border-[#26244C]">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Ward</Button>
          </div>
        </form>
      </Modal>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={form.imageId}
        category="wards"
        onSelect={(a: MediaAsset) => setForm((f) => ({ ...f, imageId: a.id, imageUrl: a.url }))}
      />
    </div>
  );
}
