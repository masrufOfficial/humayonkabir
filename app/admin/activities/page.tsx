'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Image as ImageIcon, CheckCircle2, Search } from 'lucide-react';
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

const CATEGORIES_BN = [
  'জনসেবামূলক কার্যক্রম',
  'সামাজিক উদ্যোগ',
  'এলাকাভিত্তিক সমস্যা',
  'শিক্ষা ও যুব উন্নয়ন',
  'পরিবেশ ও পরিচ্ছন্নতা',
];

interface ActivityItem {
  id: string;
  titleBn: string;
  titleEn: string | null;
  dateLabelBn: string;
  locationBn: string;
  categoryBn: string;
  descriptionBn: string;
  descriptionEn: string | null;
  detailsBn: string;
  statusTextBn: string;
  imageId: string | null;
  image: { id: string; url: string } | null;
  isVerified: boolean;
  isPublished: boolean;
}

const EMPTY = {
  titleBn: '',
  titleEn: '',
  dateLabelBn: '২০২৬',
  locationBn: '',
  categoryBn: CATEGORIES_BN[0],
  descriptionBn: '',
  descriptionEn: '',
  detailsBn: '',
  statusTextBn: 'নথিভুক্ত সামাজিক উদ্যোগ',
  imageId: null as string | null,
  imageUrl: '',
  isVerified: true,
  isPublished: true,
};

export default function ActivitiesPage() {
  const { notify, hasPerm } = useAdmin();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ActivityItem | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ActivityItem | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/activities', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load activities.');
        return;
      }
      setItems(data.items || []);
    } catch {
      setError('Failed to load activities.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = items.filter((item) => {
    if (catFilter !== 'all' && item.categoryBn !== catFilter) return false;
    if (
      search.trim() &&
      !`${item.titleBn} ${item.locationBn} ${item.categoryBn}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (item: ActivityItem) => {
    setEditing(item);
    setForm({
      titleBn: item.titleBn,
      titleEn: item.titleEn || '',
      dateLabelBn: item.dateLabelBn,
      locationBn: item.locationBn,
      categoryBn: item.categoryBn,
      descriptionBn: item.descriptionBn,
      descriptionEn: item.descriptionEn || '',
      detailsBn: item.detailsBn,
      statusTextBn: item.statusTextBn,
      imageId: item.imageId,
      imageUrl: item.image?.url || '',
      isVerified: item.isVerified,
      isPublished: item.isPublished,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? `/api/admin/activities/${editing.id}` : '/api/admin/activities';
      const res = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleBn: form.titleBn,
          titleEn: form.titleEn || null,
          dateLabelBn: form.dateLabelBn,
          locationBn: form.locationBn,
          categoryBn: form.categoryBn,
          descriptionBn: form.descriptionBn,
          descriptionEn: form.descriptionEn || null,
          detailsBn: form.detailsBn,
          statusTextBn: form.statusTextBn,
          imageId: form.imageId,
          isVerified: form.isVerified,
          isPublished: form.isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to save activity.');
        return;
      }
      notify('success', editing ? 'Activity updated.' : 'Activity created.');
      setModalOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/activities/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('success', 'Activity deleted.');
        setDeleteTarget(null);
        await load();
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
        title="Campaign Activities Management"
        description="Manage documented community outreach, social initiatives, and ward fieldwork shown in the public Activities section."
        actions={
          hasPerm('activities:create') && (
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4" /> Add Activity
            </Button>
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
            placeholder="Search activities by title or location..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
        >
          <option value="all">All Categories</option>
          {CATEGORIES_BN.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Card>

      {filtered.length === 0 ? (
        <Card><EmptyState title="No matching activities" /></Card>
      ) : (
        <Card className="overflow-hidden">
          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
            {filtered.map((item) => (
              <div key={item.id} className="p-4 space-y-2.5">
                <div className="flex items-start gap-3">
                  {item.image?.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.image.url} alt="" className="w-12 h-12 rounded-md object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-md bg-[#EFEFF6] dark:bg-[#242849] flex items-center justify-center text-[#71748D] shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <Badge variant="brand">{item.categoryBn}</Badge>
                      <Badge variant={item.isPublished ? 'success' : 'default'}>
                        {item.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </div>
                    <p className="text-sm font-bold text-[#3D405C] dark:text-white leading-snug">
                      {item.titleBn}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#71748D] line-clamp-2">{item.descriptionBn}</p>
                <div className="pt-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#71748D] truncate">
                    {item.locationBn} • {item.dateLabelBn}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {hasPerm('activities:edit') && (
                      <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </Button>
                    )}
                    {hasPerm('activities:delete') && (
                      <Button variant="danger" size="sm" onClick={() => setDeleteTarget(item)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E6E6F2] dark:border-[#26244C] text-[11px] font-bold uppercase tracking-wider text-[#71748D]">
                <th className="py-3.5 px-5">Activity</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Location & Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E6F2] dark:divide-[#26244C] text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      {item.image?.url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={item.image.url} alt="" className="w-11 h-11 rounded-md object-cover shrink-0" />
                      ) : (
                        <div className="w-11 h-11 rounded-md bg-[#EFEFF6] dark:bg-[#242849] flex items-center justify-center text-[#71748D] shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-[#3D405C] dark:text-white line-clamp-1">
                          {item.titleBn}
                        </p>
                        <p className="text-xs text-[#71748D] line-clamp-1">{item.descriptionBn}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <Badge variant="brand">{item.categoryBn}</Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-xs font-medium text-[#3D405C] dark:text-slate-200">{item.locationBn}</p>
                    <p className="text-[11px] text-[#71748D]">{item.dateLabelBn}</p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <Badge variant={item.isPublished ? 'success' : 'default'}>
                      {item.isPublished ? 'Published' : 'Draft'}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1.5">
                    {hasPerm('activities:edit') && (
                      <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </Button>
                    )}
                    {hasPerm('activities:delete') && (
                      <Button variant="danger" size="sm" onClick={() => setDeleteTarget(item)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Campaign Activity' : 'Add Campaign Activity'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Title (Bengali)" required value={form.titleBn} onChange={(e) => setForm({ ...form, titleBn: e.target.value })} />
            <Input label="Title (English)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} />
            <Select label="Category (Bengali)" value={form.categoryBn} onChange={(e) => setForm({ ...form, categoryBn: e.target.value })}>
              {CATEGORIES_BN.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
            <Input label="Date / Period Label (Bengali)" required value={form.dateLabelBn} onChange={(e) => setForm({ ...form, dateLabelBn: e.target.value })} />
            <Input label="Location (Bengali)" required value={form.locationBn} onChange={(e) => setForm({ ...form, locationBn: e.target.value })} />
            <Input label="Status Badge Text (Bengali)" required value={form.statusTextBn} onChange={(e) => setForm({ ...form, statusTextBn: e.target.value })} />
          </div>
          <Textarea label="Short Summary (Bengali)" rows={2} required value={form.descriptionBn} onChange={(e) => setForm({ ...form, descriptionBn: e.target.value })} />
          <Textarea label="Implementation Details (Bengali)" rows={3} required value={form.detailsBn} onChange={(e) => setForm({ ...form, detailsBn: e.target.value })} />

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
              <span className="text-xs font-medium">{form.imageUrl || 'No activity image attached'}</span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
              Select Image
            </Button>
          </div>

          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.isVerified} onChange={(e) => setForm({ ...form, isVerified: e.target.checked })} />
              Verified Initiative Badge
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E6E6F2] dark:border-[#26244C]">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save Changes' : 'Create Activity'}</Button>
          </div>
        </form>
      </Modal>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={form.imageId}
        category="activities"
        onSelect={(a: MediaAsset) => setForm((f) => ({ ...f, imageId: a.id, imageUrl: a.url }))}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Activity"
        message={`Delete "${deleteTarget?.titleBn}"?`}
        confirmLabel="Delete"
        loading={saving}
      />
    </div>
  );
}
