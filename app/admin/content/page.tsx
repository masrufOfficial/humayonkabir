'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Save, Send, CheckCircle2, EyeOff } from 'lucide-react';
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
  EmptyState,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

interface SectionRecord {
  id: string;
  sectionKey: string;
  titleBn: string;
  titleEn: string | null;
  subtitleBn: string | null;
  subtitleEn: string | null;
  badgeBn: string | null;
  badgeEn: string | null;
  bodyBn: string | null;
  bodyEn: string | null;
  isPublished: boolean;
  hasUnpublishedDraft: boolean;
  draftJson: Record<string, unknown> | null;
  updatedAt: string;
}

interface PageRecord {
  id: string;
  slug: string;
  titleBn: string;
  titleEn: string;
  status: string;
  sections: SectionRecord[];
}

export default function ContentManagementPage() {
  const { notify, hasPerm } = useAdmin();
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [form, setForm] = useState({
    titleBn: '',
    titleEn: '',
    subtitleBn: '',
    subtitleEn: '',
    badgeBn: '',
    badgeEn: '',
    bodyBn: '',
    bodyEn: '',
    isPublished: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');

  const selectSection = useCallback((sec: SectionRecord) => {
    setSelectedId(sec.id);
    const source = sec.hasUnpublishedDraft && sec.draftJson ? { ...sec, ...sec.draftJson } : sec;
    setForm({
      titleBn: String(source.titleBn || ''),
      titleEn: String(source.titleEn || ''),
      subtitleBn: String(source.subtitleBn || ''),
      subtitleEn: String(source.subtitleEn || ''),
      badgeBn: String(source.badgeBn || ''),
      badgeEn: String(source.badgeEn || ''),
      bodyBn: String(source.bodyBn || ''),
      bodyEn: String(source.bodyEn || ''),
      isPublished: Boolean(source.isPublished ?? true),
    });
    setDirty(false);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/content', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load content sections.');
        return;
      }
      setPages(data.pages || []);
      const firstSection = data.pages?.[0]?.sections?.[0];
      if (firstSection) {
        selectSection(firstSection);
      }
    } catch {
      setError('Unable to load content sections.');
    } finally {
      setLoading(false);
    }
  }, [selectSection]);

  useEffect(() => {
    load();
  }, [load]);

  const allSections = pages.flatMap((p) => p.sections);
  const activeSection = allSections.find((s) => s.id === selectedId);

  const handleSave = async (mode: 'draft' | 'publish') => {
    if (!activeSection) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/content/${activeSection.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to save section.');
        return;
      }
      setPages((prev) =>
        prev.map((p) => ({
          ...p,
          sections: p.sections.map((s) => (s.id === activeSection.id ? data.section : s)),
        }))
      );
      setDirty(false);
      notify(
        'success',
        mode === 'publish'
          ? `Published "${activeSection.sectionKey}" section to live site.`
          : `Saved draft for "${activeSection.sectionKey}".`
      );
    } catch {
      notify('error', 'Failed to update content section.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Page Content Management"
        description="Edit structured headings, badges, subtitles, and policy notices across all homepage sections without touching code."
      />

      {allSections.length === 0 ? (
        <Card>
          <EmptyState title="No content sections found" description="Run database seed to populate homepage sections." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Mobile Section Selector */}
          <div className="lg:hidden">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#71748D] mb-1.5">
              Select Homepage Section
            </label>
            <select
              value={selectedId}
              onChange={(e) => {
                const found = allSections.find((s) => s.id === e.target.value);
                if (found) selectSection(found);
              }}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#151332] font-semibold"
            >
              {allSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.sectionKey.toUpperCase()} — {sec.titleBn}
                </option>
              ))}
            </select>
          </div>

          {/* Desktop Section List */}
          <Card className="hidden lg:block lg:col-span-4 overflow-hidden">
            <CardHeader title="Homepage Sections" subtitle={`${allSections.length} managed blocks`} />
            <div className="divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
              {allSections.map((sec) => {
                const isActive = sec.id === selectedId;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => selectSection(sec)}
                    className={`w-full text-left px-4 py-3.5 transition-colors flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-[#E5E8FF]/60 dark:bg-[#242849] border-l-4 border-[#5969FF]'
                        : 'hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5969FF]">
                        {sec.sectionKey}
                      </p>
                      <p className="text-sm font-semibold text-[#3D405C] dark:text-slate-100 truncate mt-0.5">
                        {sec.titleBn}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      {sec.isPublished ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-[#71748D]" />
                      )}
                      {sec.hasUnpublishedDraft && <Badge variant="warning">Draft</Badge>}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Section Editor */}
          <Card className="lg:col-span-8">
            {activeSection && (
              <>
                <CardHeader
                  title={`Edit Section: ${activeSection.sectionKey.toUpperCase()}`}
                  subtitle={`Last updated ${new Date(activeSection.updatedAt).toLocaleString()}`}
                  action={
                    <div className="flex items-center gap-2">
                      {dirty && <Badge variant="warning">Unsaved</Badge>}
                      {hasPerm('content:edit') && (
                        <Button variant="outline" size="sm" loading={saving} onClick={() => handleSave('draft')}>
                          <Save className="w-3.5 h-3.5" /> Save Draft
                        </Button>
                      )}
                      {hasPerm('content:publish') && (
                        <Button variant="primary" size="sm" loading={saving} onClick={() => handleSave('publish')}>
                          <Send className="w-3.5 h-3.5" /> Publish Live
                        </Button>
                      )}
                    </div>
                  }
                />
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Eyebrow / Badge (Bengali)"
                      value={form.badgeBn}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, badgeBn: e.target.value }));
                        setDirty(true);
                      }}
                    />
                    <Input
                      label="Eyebrow / Badge (English)"
                      value={form.badgeEn}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, badgeEn: e.target.value }));
                        setDirty(true);
                      }}
                    />
                    <Input
                      label="Section Heading (Bengali)"
                      required
                      value={form.titleBn}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, titleBn: e.target.value }));
                        setDirty(true);
                      }}
                    />
                    <Input
                      label="Section Heading (English)"
                      value={form.titleEn}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, titleEn: e.target.value }));
                        setDirty(true);
                      }}
                    />
                  </div>
                  <Textarea
                    label="Subtitle / Lead Text (Bengali)"
                    rows={3}
                    value={form.subtitleBn}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, subtitleBn: e.target.value }));
                      setDirty(true);
                    }}
                  />
                  <Textarea
                    label="Subtitle / Lead Text (English)"
                    rows={2}
                    value={form.subtitleEn}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, subtitleEn: e.target.value }));
                      setDirty(true);
                    }}
                  />
                  <Textarea
                    label="Body / Transparency Notice (Bengali)"
                    rows={4}
                    value={form.bodyBn}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, bodyBn: e.target.value }));
                      setDirty(true);
                    }}
                  />
                  <label className="flex items-center gap-2.5 pt-2 text-sm font-medium text-[#3D405C] dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, isPublished: e.target.checked }));
                        setDirty(true);
                      }}
                      className="rounded border-[#D8DAE8] text-[#5969FF] focus:ring-[#5969FF]"
                    />
                    Published and visible on the public website
                  </label>
                </div>
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
