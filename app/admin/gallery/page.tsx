'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  FolderPlus,
  Image as ImageIcon,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  Card,
  CardHeader,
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

interface GalleryCategory {
  id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string | null;
  isPublished: boolean;
  _count?: { items: number };
}

interface GalleryItem {
  id: string;
  categoryId: string;
  mediaId: string;
  titleBn: string;
  titleEn: string | null;
  descriptionBn: string | null;
  descriptionEn: string | null;
  sortOrder: number;
  isPublished: boolean;
  media: { id: string; url: string; originalName: string };
  category: { id: string; nameBn: string; nameEn: string };
}

export default function GalleryPage() {
  const { notify, hasPerm } = useAdmin();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [activeCat, setActiveCat] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [itemModal, setItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [itemForm, setItemForm] = useState({
    categoryId: '',
    mediaId: '',
    mediaUrl: '',
    titleBn: '',
    titleEn: '',
    descriptionBn: '',
    descriptionEn: '',
    isPublished: true,
  });

  const [catModal, setCatModal] = useState(false);
  const [catForm, setCatForm] = useState({ slug: '', nameBn: '', nameEn: '', descriptionBn: '' });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<GalleryItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/gallery', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load gallery.');
        return;
      }
      setItems(data.items || []);
      setCategories(data.categories || []);
    } catch {
      setError('Failed to load gallery.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visibleItems =
    activeCat === 'all' ? items : items.filter((i) => i.categoryId === activeCat);

  const openAddItem = () => {
    setEditingItem(null);
    setItemForm({
      categoryId: categories[0]?.id || '',
      mediaId: '',
      mediaUrl: '',
      titleBn: '',
      titleEn: '',
      descriptionBn: '',
      descriptionEn: '',
      isPublished: true,
    });
    setItemModal(true);
  };

  const openEditItem = (item: GalleryItem) => {
    setEditingItem(item);
    setItemForm({
      categoryId: item.categoryId,
      mediaId: item.mediaId,
      mediaUrl: item.media.url,
      titleBn: item.titleBn,
      titleEn: item.titleEn || '',
      descriptionBn: item.descriptionBn || '',
      descriptionEn: item.descriptionEn || '',
      isPublished: item.isPublished,
    });
    setItemModal(true);
  };

  const saveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.mediaId) {
      notify('error', 'Please select or upload an image first.');
      return;
    }
    setSaving(true);
    try {
      const url = editingItem ? `/api/admin/gallery/${editingItem.id}` : '/api/admin/gallery';
      const res = await fetch(url, {
        method: editingItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: itemForm.categoryId,
          mediaId: itemForm.mediaId,
          titleBn: itemForm.titleBn,
          titleEn: itemForm.titleEn || null,
          descriptionBn: itemForm.descriptionBn || null,
          descriptionEn: itemForm.descriptionEn || null,
          isPublished: itemForm.isPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to save gallery image.');
        return;
      }
      notify('success', editingItem ? 'Gallery item updated.' : 'Image added to gallery.');
      setItemModal(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/gallery/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(catForm),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to create category.');
        return;
      }
      notify('success', 'Gallery category created.');
      setCatForm({ slug: '', nameBn: '', nameEn: '', descriptionBn: '' });
      setCatModal(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const reorderItem = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [m] = next.splice(idx, 1);
    next.splice(target, 0, m);
    setItems(next);
    const res = await fetch('/api/admin/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedIds: next.map((i) => i.id) }),
    });
    if (res.ok) notify('success', 'Gallery order updated.');
  };

  const togglePublish = async (item: GalleryItem) => {
    const res = await fetch(`/api/admin/gallery/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !item.isPublished }),
    });
    if (res.ok) {
      notify('success', !item.isPublished ? 'Gallery item published.' : 'Gallery item unpublished.');
      await load();
    }
  };

  const confirmDelete = async () => {
    if (!deleteItem) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/gallery/${deleteItem.id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('success', 'Gallery item removed.');
        setDeleteItem(null);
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
        title="Gallery Management"
        description="Organize public campaign photo albums, bilingual captions, display order, and publication status."
        actions={
          <>
            {hasPerm('gallery:create') && (
              <>
                <Button variant="outline" onClick={() => setCatModal(true)}>
                  <FolderPlus className="w-4 h-4" /> New Category
                </Button>
                <Button onClick={openAddItem}>
                  <Plus className="w-4 h-4" /> Add Gallery Image
                </Button>
              </>
            )}
          </>
        }
      />

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveCat('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
            activeCat === 'all'
              ? 'bg-[#5969FF] text-white'
              : 'bg-white dark:bg-[#151332] text-[#71748D] border border-[#E6E6F2] dark:border-[#26244C]'
          }`}
        >
          All ({items.length})
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveCat(c.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              activeCat === c.id
                ? 'bg-[#5969FF] text-white'
                : 'bg-white dark:bg-[#151332] text-[#71748D] border border-[#E6E6F2] dark:border-[#26244C]'
            }`}
          >
            {c.nameEn} ({c._count?.items ?? 0})
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <Card>
          <EmptyState
            title="No gallery images in this category"
            action={hasPerm('gallery:create') && <Button onClick={openAddItem}>Add First Image</Button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleItems.map((item, idx) => (
            <Card key={item.id} className="overflow-hidden flex flex-col justify-between">
              <div>
                <div
                  className="aspect-[4/3] bg-[#EFEFF6] dark:bg-[#0E0C28] relative cursor-pointer group overflow-hidden"
                  onClick={() => setPreviewItem(item)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.media.url}
                    alt={item.titleBn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    <Badge variant={item.isPublished ? 'success' : 'default'}>
                      {item.isPublished ? 'Published' : 'Hidden'}
                    </Badge>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-[11px] font-semibold text-[#5969FF]">{item.category.nameBn}</p>
                  <h4 className="text-sm font-bold text-[#3D405C] dark:text-white mt-0.5 line-clamp-1">
                    {item.titleBn}
                  </h4>
                  {item.descriptionBn && (
                    <p className="text-xs text-[#71748D] mt-1 line-clamp-2">{item.descriptionBn}</p>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {activeCat === 'all' && hasPerm('gallery:edit') && (
                    <>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => reorderItem(idx, -1)}
                        className="p-1 rounded hover:bg-[#EFEFF6] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === visibleItems.length - 1}
                        onClick={() => reorderItem(idx, 1)}
                        className="p-1 rounded hover:bg-[#EFEFF6] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  {hasPerm('gallery:publish') && (
                    <button
                      type="button"
                      onClick={() => togglePublish(item)}
                      className="p-1 rounded hover:bg-[#EFEFF6] text-[#71748D]"
                      title={item.isPublished ? 'Unpublish' : 'Publish'}
                    >
                      {item.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {hasPerm('gallery:edit') && (
                    <Button variant="outline" size="sm" onClick={() => openEditItem(item)}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  {hasPerm('gallery:delete') && (
                    <Button variant="danger" size="sm" onClick={() => setDeleteItem(item)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Categories Table */}
      <Card>
        <CardHeader title="Gallery Categories" subtitle="Manage album groups" />
        <div className="divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
          {categories.map((cat) => (
            <div key={cat.id} className="px-5 py-3 flex items-center justify-between text-sm">
              <div>
                <p className="font-semibold text-[#3D405C] dark:text-white">
                  {cat.nameEn} <span className="text-[#71748D] font-normal">({cat.nameBn})</span>
                </p>
                <p className="text-xs text-[#71748D]">slug: {cat.slug}</p>
              </div>
              <Badge variant="brand">{cat._count?.items ?? 0} images</Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Add/Edit Gallery Item Modal */}
      <Modal
        open={itemModal}
        onClose={() => setItemModal(false)}
        title={editingItem ? 'Edit Gallery Item' : 'Add Gallery Image'}
      >
        <form onSubmit={saveItem} className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg border border-[#E6E6F2] dark:border-[#26244C]">
            <div className="flex items-center gap-3">
              {itemForm.mediaUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={itemForm.mediaUrl} alt="" className="w-16 h-12 rounded object-cover" />
              ) : (
                <div className="w-16 h-12 rounded bg-[#EFEFF6] flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-[#71748D]" />
                </div>
              )}
              <span className="text-xs font-medium">
                {itemForm.mediaUrl ? 'Image selected' : 'Select or upload an image *'}
              </span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
              Choose / Upload
            </Button>
          </div>

          <Select
            label="Category"
            required
            value={itemForm.categoryId}
            onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.nameEn} ({c.nameBn})</option>
            ))}
          </Select>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Title (Bengali)" required value={itemForm.titleBn} onChange={(e) => setItemForm({ ...itemForm, titleBn: e.target.value })} />
            <Input label="Title (English)" value={itemForm.titleEn} onChange={(e) => setItemForm({ ...itemForm, titleEn: e.target.value })} />
          </div>
          <Textarea label="Description (Bengali)" rows={2} value={itemForm.descriptionBn} onChange={(e) => setItemForm({ ...itemForm, descriptionBn: e.target.value })} />
          <Textarea label="Description (English)" rows={2} value={itemForm.descriptionEn} onChange={(e) => setItemForm({ ...itemForm, descriptionEn: e.target.value })} />

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={itemForm.isPublished} onChange={(e) => setItemForm({ ...itemForm, isPublished: e.target.checked })} />
            Published on public website
          </label>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E6E6F2] dark:border-[#26244C]">
            <Button type="button" variant="outline" onClick={() => setItemModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editingItem ? 'Save Changes' : 'Add to Gallery'}</Button>
          </div>
        </form>
      </Modal>

      {/* New Category Modal */}
      <Modal open={catModal} onClose={() => setCatModal(false)} title="New Gallery Category" maxWidth="max-w-lg">
        <form onSubmit={saveCategory} className="space-y-4">
          <Input label="Slug" required placeholder="ward-visits" value={catForm.slug} onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })} />
          <Input label="Name (Bengali)" required value={catForm.nameBn} onChange={(e) => setCatForm({ ...catForm, nameBn: e.target.value })} />
          <Input label="Name (English)" required value={catForm.nameEn} onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })} />
          <Textarea label="Description (Bengali)" rows={2} value={catForm.descriptionBn} onChange={(e) => setCatForm({ ...catForm, descriptionBn: e.target.value })} />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button type="button" variant="outline" onClick={() => setCatModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Create Category</Button>
          </div>
        </form>
      </Modal>

      {/* Preview Lightbox */}
      <Modal open={Boolean(previewItem)} onClose={() => setPreviewItem(null)} title={previewItem?.titleBn || 'Preview'}>
        {previewItem && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewItem.media.url} alt={previewItem.titleBn} className="w-full max-h-[60vh] object-contain rounded-lg bg-[#EFEFF6]" />
            {previewItem.descriptionBn && <p className="text-sm text-[#3D405C] dark:text-slate-200">{previewItem.descriptionBn}</p>}
            {previewItem.descriptionEn && <p className="text-xs text-[#71748D]">{previewItem.descriptionEn}</p>}
          </div>
        )}
      </Modal>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedId={itemForm.mediaId}
        category="gallery"
        onSelect={(a: MediaAsset) =>
          setItemForm((f) => ({
            ...f,
            mediaId: a.id,
            mediaUrl: a.url,
            titleBn: f.titleBn || a.altTextBn || a.originalName,
          }))
        }
      />

      <ConfirmDialog
        open={Boolean(deleteItem)}
        onClose={() => setDeleteItem(null)}
        onConfirm={confirmDelete}
        title="Remove Gallery Item"
        message={`Remove "${deleteItem?.titleBn}" from the public gallery?`}
        confirmLabel="Remove"
        loading={saving}
      />
    </div>
  );
}
