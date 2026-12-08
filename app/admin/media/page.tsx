'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Upload, Search, Trash2, Copy, Pencil, RefreshCw } from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Select,
  Badge,
  PageHeader,
  Modal,
  ConfirmDialog,
  Skeleton,
  EmptyState,
  ErrorBanner,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

interface MediaRecord {
  id: string;
  originalName: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altTextBn: string | null;
  altTextEn: string | null;
  category: string;
  createdAt: string;
  _count: {
    heroProfiles: number;
    formalProfiles: number;
    developmentItems: number;
    activities: number;
    galleryItems: number;
    wards: number;
  };
}

const MEDIA_CATEGORIES = ['general', 'candidate', 'priorities', 'activities', 'gallery', 'wards'];

export default function MediaLibraryPage() {
  const { notify, hasPerm } = useAdmin();
  const [items, setItems] = useState<MediaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [uploadCategory, setUploadCategory] = useState('general');

  const [editing, setEditing] = useState<MediaRecord | null>(null);
  const [editForm, setEditForm] = useState({ altTextBn: '', altTextEn: '', category: 'general' });
  const [deleteTarget, setDeleteTarget] = useState<MediaRecord | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (catFilter !== 'all') qs.set('category', catFilter);
      const res = await fetch(`/api/admin/media?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load media library.');
        return;
      }
      setItems(data.items || []);
    } catch {
      setError('Failed to load media library.');
    } finally {
      setLoading(false);
    }
  }, [search, catFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const usageCount = (m: MediaRecord) =>
    m._count.heroProfiles +
    m._count.formalProfiles +
    m._count.developmentItems +
    m._count.activities +
    m._count.galleryItems +
    m._count.wards;

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('category', uploadCategory);
      Array.from(files).forEach((f) => fd.append('files', f));
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Upload failed.');
        return;
      }
      notify('success', `Uploaded ${data.items?.length || 1} image(s) successfully.`);
      await load();
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>, mediaId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/admin/media/${mediaId}`, { method: 'PUT', body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Replace failed.');
        return;
      }
      notify('success', 'Image file replaced across all linked references.');
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const saveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/media/${editing.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        notify('success', 'Media metadata updated.');
        setEditing(null);
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/media/${deleteTarget.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Delete blocked.');
        return;
      }
      notify('success', 'Unused media file deleted.');
      setDeleteTarget(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Centralized Media Library"
        description="Upload validated images (JPEG, PNG, WebP, GIF up to 5 MB), inspect usage, replace files, and reuse media across modules."
        actions={
          hasPerm('media:create') && (
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
                className="flex-1 sm:flex-none px-3 py-2 text-xs font-semibold rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#151332]"
              >
                {MEDIA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>Folder: {c}</option>
                ))}
              </select>
              <label className="cursor-pointer">
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleMultiUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-[#5969FF] hover:bg-[#4554E8] text-white">
                  <Upload className="w-4 h-4" />
                  {uploading ? 'Uploading...' : 'Upload Images'}
                </span>
              </label>
            </div>
          )
        }
      />

      <Card className="p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#71748D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media by filename or alt text..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
        >
          <option value="all">All Categories</option>
          {MEDIA_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <Card><EmptyState title="No media files found" description="Upload images above to populate your media library." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((m) => {
            const refs = usageCount(m);
            return (
              <Card key={m.id} className="overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-[4/3] bg-[#EFEFF6] dark:bg-[#0E0C28] relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.altTextEn || m.originalName} className="w-full h-full object-cover" />
                    <span className="absolute top-2 right-2">
                      <Badge variant={refs > 0 ? 'brand' : 'default'}>
                        {refs > 0 ? `In use (${refs})` : 'Unused'}
                      </Badge>
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="text-xs font-bold text-[#3D405C] dark:text-white truncate">{m.originalName}</p>
                    <p className="text-[11px] text-[#71748D] mt-0.5">
                      {m.category} • {(m.sizeBytes / 1024).toFixed(1)} KB • {m.mimeType.replace('image/', '').toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="px-3.5 py-2.5 border-t border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.url);
                      notify('info', 'Copied media URL to clipboard.');
                    }}
                  >
                    <Copy className="w-3.5 h-3.5" /> URL
                  </Button>
                  <div className="flex items-center gap-1">
                    {hasPerm('media:edit') && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditing(m);
                          setEditForm({
                            altTextBn: m.altTextBn || '',
                            altTextEn: m.altTextEn || '',
                            category: m.category,
                          });
                        }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    {hasPerm('media:delete') && (
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={refs > 0}
                        title={refs > 0 ? 'Remove references before deleting' : 'Delete file'}
                        onClick={() => setDeleteTarget(m)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Media Metadata & Replace File">
        {editing && (
          <form onSubmit={saveMetadata} className="space-y-4">
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={editing.url} alt="" className="w-24 h-20 rounded-lg object-cover border border-[#E6E6F2]" />
              <div className="space-y-1.5">
                <p className="text-sm font-bold">{editing.originalName}</p>
                <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-[#5969FF] hover:underline">
                  <RefreshCw className="w-3.5 h-3.5" />
                  Replace underlying image file
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => handleReplaceFile(e, editing.id)}
                  />
                </label>
              </div>
            </div>

            <Input label="Alt Text (Bengali)" value={editForm.altTextBn} onChange={(e) => setEditForm({ ...editForm, altTextBn: e.target.value })} />
            <Input label="Alt Text (English)" value={editForm.altTextEn} onChange={(e) => setEditForm({ ...editForm, altTextEn: e.target.value })} />
            <Select label="Category" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}>
              {MEDIA_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" loading={saving}>Save Metadata</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Media File"
        message={`Permanently delete unused file "${deleteTarget?.originalName}" from storage?`}
        confirmLabel="Delete File"
        loading={saving}
      />
    </div>
  );
}
