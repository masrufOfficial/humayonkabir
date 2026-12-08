'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Upload, Search, Check, Image as ImageIcon } from 'lucide-react';
import { Button, Modal, Skeleton } from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

export interface MediaAsset {
  id: string;
  url: string;
  originalName: string;
  altTextBn: string | null;
  altTextEn: string | null;
  category: string;
  mimeType: string;
  sizeBytes: number;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  selectedId,
  category = 'general',
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  selectedId?: string | null;
  category?: string;
}) {
  const { notify, hasPerm } = useAdmin();
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      const res = await fetch(`/api/admin/media?${qs.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (open) loadMedia();
  }, [open, loadMedia]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('category', category);
      const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Upload failed.');
        return;
      }
      notify('success', 'Image uploaded to media library.');
      await loadMedia();
      if (data.item) {
        onSelect(data.item);
        onClose();
      }
    } catch {
      notify('error', 'Failed to upload image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Select Media Asset"
      subtitle="Reuse an existing uploaded image or upload a new validated image."
      maxWidth="max-w-4xl"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#71748D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by filename or alt text..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
          />
        </div>
        {hasPerm('media:create') && (
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-[#5969FF] hover:bg-[#4554E8] text-white">
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload New Image'}
            </span>
          </label>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#71748D]">
          <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
          No matching media found. Upload an image above to get started.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {items.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                className={`group relative rounded-lg border overflow-hidden text-left transition-all ${
                  isSelected
                    ? 'border-[#5969FF] ring-2 ring-[#5969FF]/30'
                    : 'border-[#E6E6F2] dark:border-[#26244C] hover:border-[#5969FF]'
                }`}
              >
                <div className="aspect-[4/3] bg-[#EFEFF6] dark:bg-[#0E0C28] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.altTextEn || item.originalName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                {isSelected && (
                  <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#5969FF] text-white flex items-center justify-center shadow">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
                <div className="p-2 bg-white dark:bg-[#151332]">
                  <p className="text-xs font-medium text-[#3D405C] dark:text-slate-200 truncate">
                    {item.originalName}
                  </p>
                  <p className="text-[10px] text-[#71748D] truncate">
                    {item.category} • {(item.sizeBytes / 1024).toFixed(0)} KB
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>
    </Modal>
  );
}
