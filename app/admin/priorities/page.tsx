'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Textarea,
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
import { MediaPickerModal, MediaAsset } from '@/components/admin/shared/MediaPickerModal';

interface PriorityItem {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string | null;
  descriptionBn: string;
  descriptionEn: string | null;
  icon: string;
  detailsBn: string[];
  detailsEn: string[] | null;
  imageId: string | null;
  image: { id: string; url: string; originalName: string } | null;
  sortOrder: number;
  isPublished: boolean;
}

const ICONS = ['Milestone', 'Trash2', 'Droplets', 'FileCheck', 'GraduationCap', 'Trees', 'CheckCircle2'];

const EMPTY = {
  slug: '',
  titleBn: '',
  titleEn: '',
  descriptionBn: '',
  descriptionEn: '',
  icon: 'CheckCircle2',
  detailsBnText: '',
  imageId: null as string | null,
  imageUrl: '' as string,
  isPublished: true,
};

export default function PrioritiesPage() {
  const { notify, hasPerm } = useAdmin();
  const [items, setItems] = useState<PriorityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PriorityItem | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PriorityItem | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/priorities', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load development priorities.');
        return;
      }
      setItems(data.items || []);
    } catch {
      setError('Network error loading priorities.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (item: PriorityItem) => {
    setEditing(item);
    setForm({
      slug: item.slug,
      titleBn: item.titleBn,
      titleEn: item.titleEn || '',
      descriptionBn: item.descriptionBn,
      descriptionEn: item.descriptionEn || '',
      icon: item.icon,
      detailsBnText: Array.isArray(item.detailsBn) ? item.detailsBn.join('\n') : '',
      imageId: item.imageId,
      imageUrl: item.image?.url || '',
      isPublished: item.isPublished,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const detailsBn = form.detailsBnText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (detailsBn.length === 0) {
      notify('error', 'Add at least one priority highlight bullet.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        slug: form.slug.trim().toLowerCase(),
        titleBn: form.titleBn,
        titleEn: form.titleEn || null,
        descriptionBn: form.descriptionBn,
        descriptionEn: form.descriptionEn || null,
        icon: form.icon,
        detailsBn,
        imageId: form.imageId,
        isPublished: form.isPublished,
      };
      const url = editing ? `/api/admin/priorities/${editing.id}` : '/api/admin/priorities';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to save priority.');
        return;
      }
      notify('success', editing ? 'Priority updated.' : 'Priority created.');
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleReorder = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    setItems(reordered);

    const res = await fetch('/api/admin/priorities', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: reordered.map((i) => i.id) }),
    });
    if (res.ok) notify('success', 'Display order updated on public site.');
    else await load();
  };

  const togglePublish = async (item: PriorityItem) => {
    const res = await fetch(`/api/admin/priorities/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !item.isPublished }),
    });
    if (res.ok) {
      notify('success', !item.isPublished ? 'Priority published.' : 'Priority unpublished.');
      await load();
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/priorities/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('success', 'Development priority deleted.');
        setDeleteTarget(null);
        await load();
      } else {
        const d = await res.json();
        notify('error', d.error || 'Delete failed.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-80 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Development Priorities Management"
        description="Manage, reorder, and publish the citizen development priority sectors displayed on the public website."
        actions={
          hasPerm('priorities:create') && (
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" /> Add Priority
            </Button>
          )
        }
      />

      {items.length === 0 ? (
        <Card>
          <EmptyState
            title="No development priorities configured"
            action={hasPerm('priorities:create') && <Button onClick={openCreate}>Create First Priority</Button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((item, idx) => (
            <Card key={item.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-md bg-[#E5E8FF] dark:bg-[#5969FF]/20 text-[#5969FF] text-xs font-bold flex items-center justify-center">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <Badge variant={item.isPublished ? 'success' : 'default'}>
                      {item.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    {hasPerm('priorities:edit') && (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleReorder(idx, -1)}
                          className="p-1 rounded hover:bg-[#EFEFF6] dark:hover:bg-[#242849] disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === items.length - 1}
                          onClick={() => handleReorder(idx, 1)}
                          className="p-1 rounded hover:bg-[#EFEFF6] dark:hover:bg-[#242849] disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {item.image?.url && (
                  <div className="aspect-[16/9] rounded-md overflow-hidden mb-3 bg-[#EFEFF6]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.image.url} alt={item.titleBn} className="w-full h-full object-cover" />
                  </div>
                )}

                <h3 className="text-base font-bold text-[#3D405C] dark:text-white">{item.titleBn}</h3>
                {item.titleEn && <p className="text-xs text-[#5969FF] font-medium">{item.titleEn}</p>}
                <p className="text-xs text-[#71748D] dark:text-slate-300 mt-2 line-clamp-3">
                  {item.descriptionBn}
                </p>

                <ul className="mt-3 space-y-1 text-xs text-[#71748D] dark:text-slate-400">
                  {(Array.isArray(item.detailsBn) ? item.detailsBn : []).slice(0, 3).map((d, i) => (
                    <li key={i} className="truncate">• {d}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between gap-2">
                {hasPerm('priorities:publish') && (
                  <Button variant="ghost" size="sm" onClick={() => togglePublish(item)}>
                    {item.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {item.isPublished ? 'Unpublish' : 'Publish'}
                  </Button>
                )}
                <div className="flex items-center gap-1.5">
                  {hasPerm('priorities:edit') && (
                    <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                  )}
                  {hasPerm('priorities:delete') && (
                    <Button variant="danger" size="sm" onClick={() => setDeleteTarget(item)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Development Priority' : 'Create Development Priority'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Slug (URL-safe identifier)"
              required
              placeholder="roads-and-connectivity"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
            <Select
              label="Icon"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
            >
              {ICONS.map((ic) => (
                <option key={ic} value={ic}>{ic}</option>
              ))}
            </Select>
            <Input
              label="Title (Bengali)"
              required
              value={form.titleBn}
              onChange={(e) => setForm({ ...form, titleBn: e.target.value })}
            />
            <Input
              label="Title (English)"
              value={form.titleEn}
              onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
            />
          </div>
          <Textarea
            label="Description (Bengali)"
            rows={3}
            required
            value={form.descriptionBn}
            onChange={(e) => setForm({ ...form, descriptionBn: e.target.value })}
          />
          <Textarea
            label="Description (English)"
            rows={2}
            value={form.descriptionEn}
            onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
          />
          <Textarea
            label="Key Action Bullets (Bengali, one per line)"
            rows={4}
            required
            value={form.detailsBnText}
            onChange={(e) => setForm({ ...form, detailsBnText: e.target.value })}
          />

          <div className="flex items-center justify-between p-3 rounded-lg border border-[#E6E6F2] dark:border-[#26244C]">
            <div className="flex items-center gap-3">
              {form.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={form.imageUrl} alt="Priority" className="w-12 h-12 rounded object-cover" />
              ) : (
                <div className="w-12 h-12 rounded bg-[#EFEFF6] dark:bg-[#242849] flex items-center justify-center text-[#71748D]">
                  <ImageIcon className="w-5 h-5" />
                </div>
              )}
              <div>
                <p className="text-xs font-semibold">Supporting Image (Optional)</p>
                <p className="text-[11px] text-[#71748D]">{form.imageUrl || 'No image selected'}</p>
              </div>
            </div>
            <div className="flex gap-2">
              {form.imageId && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ ...form, imageId: null, imageUrl: '' })}>
                  Remove
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
                Choose Media
              </Button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Publish immediately to public website
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E6E6F2] dark:border-[#26244C]">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Create Priority'}</Button>
          </div>
        </form>
      </Modal>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={form.imageId}
        category="priorities"
        onSelect={(asset: MediaAsset) =>
          setForm((f) => ({ ...f, imageId: asset.id, imageUrl: asset.url }))
        }
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Development Priority"
        message={`Are you sure you want to permanently remove "${deleteTarget?.titleBn}"? It will also be removed from the public website.`}
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
