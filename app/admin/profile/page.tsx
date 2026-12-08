'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Save, Send, Image as ImageIcon, Plus, Trash2, AlertTriangle } from 'lucide-react';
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
import { MediaPickerModal, MediaAsset } from '@/components/admin/shared/MediaPickerModal';

interface ProfileForm {
  nameBn: string;
  nameEn: string;
  designationBn: string;
  designationEn: string;
  locationBn: string;
  locationEn: string;
  themeBn: string;
  themeEn: string;
  eyebrowBn: string;
  eyebrowEn: string;
  heroHeadlineBn: string;
  heroHeadlineEn: string;
  heroHeadlineAccentBn: string;
  heroHeadlineAccentEn: string;
  heroSupportBn: string;
  heroSupportEn: string;
  heroPortraitUrl: string;
  formalPortraitUrl: string;
  heroPortraitMediaId: string | null;
  formalPortraitMediaId: string | null;
  bioHeadingBn: string;
  bioHeadingEn: string;
  bioSubtitleBn: string;
  bioSubtitleEn: string;
  bioTextBn: string;
  bioTextEn: string;
  bioParagraph2Bn: string;
  bioParagraph2En: string;
  specialMessageBn: string;
  specialMessageEn: string;
  credoQuoteBn: string;
  credoQuoteEn: string;
  valuesJson: { title: string; description: string; icon: string }[];
  visionTitleBn: string;
  visionTitleEn: string;
  visionTextBn: string;
  visionTextEn: string;
  visionPointsJson: string[];
  missionTitleBn: string;
  missionTitleEn: string;
  missionTextBn: string;
  missionTextEn: string;
  missionPointsJson: string[];
}

const EMPTY_FORM: ProfileForm = {
  nameBn: '',
  nameEn: '',
  designationBn: '',
  designationEn: '',
  locationBn: '',
  locationEn: '',
  themeBn: '',
  themeEn: '',
  eyebrowBn: '',
  eyebrowEn: '',
  heroHeadlineBn: '',
  heroHeadlineEn: '',
  heroHeadlineAccentBn: '',
  heroHeadlineAccentEn: '',
  heroSupportBn: '',
  heroSupportEn: '',
  heroPortraitUrl: '/images/humayonkabir.png',
  formalPortraitUrl: '/images/poster.jpeg',
  heroPortraitMediaId: null,
  formalPortraitMediaId: null,
  bioHeadingBn: '',
  bioHeadingEn: '',
  bioSubtitleBn: '',
  bioSubtitleEn: '',
  bioTextBn: '',
  bioTextEn: '',
  bioParagraph2Bn: '',
  bioParagraph2En: '',
  specialMessageBn: '',
  specialMessageEn: '',
  credoQuoteBn: '',
  credoQuoteEn: '',
  valuesJson: [],
  visionTitleBn: '',
  visionTitleEn: '',
  visionTextBn: '',
  visionTextEn: '',
  visionPointsJson: [],
  missionTitleBn: '',
  missionTitleEn: '',
  missionTextBn: '',
  missionTextEn: '',
  missionPointsJson: [],
};

export default function CandidateProfilePage() {
  const { notify, hasPerm } = useAdmin();
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [error, setError] = useState('');
  const [pickerTarget, setPickerTarget] = useState<'hero' | 'formal' | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/profile', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load candidate profile.');
        return;
      }
      if (data.profile) {
        const p = data.profile.hasUnpublishedDraft && data.profile.draftPayload
          ? { ...data.profile, ...data.profile.draftPayload }
          : data.profile;
        setHasDraft(Boolean(data.profile.hasUnpublishedDraft));
        setForm({
          nameBn: p.nameBn || '',
          nameEn: p.nameEn || '',
          designationBn: p.designationBn || '',
          designationEn: p.designationEn || '',
          locationBn: p.locationBn || '',
          locationEn: p.locationEn || '',
          themeBn: p.themeBn || '',
          themeEn: p.themeEn || '',
          eyebrowBn: p.eyebrowBn || '',
          eyebrowEn: p.eyebrowEn || '',
          heroHeadlineBn: p.heroHeadlineBn || '',
          heroHeadlineEn: p.heroHeadlineEn || '',
          heroHeadlineAccentBn: p.heroHeadlineAccentBn || '',
          heroHeadlineAccentEn: p.heroHeadlineAccentEn || '',
          heroSupportBn: p.heroSupportBn || '',
          heroSupportEn: p.heroSupportEn || '',
          heroPortraitUrl: p.heroPortraitUrl || '/images/humayonkabir.png',
          formalPortraitUrl: p.formalPortraitUrl || '/images/poster.jpeg',
          heroPortraitMediaId: p.heroPortraitMediaId || null,
          formalPortraitMediaId: p.formalPortraitMediaId || null,
          bioHeadingBn: p.bioHeadingBn || '',
          bioHeadingEn: p.bioHeadingEn || '',
          bioSubtitleBn: p.bioSubtitleBn || '',
          bioSubtitleEn: p.bioSubtitleEn || '',
          bioTextBn: p.bioTextBn || '',
          bioTextEn: p.bioTextEn || '',
          bioParagraph2Bn: p.bioParagraph2Bn || '',
          bioParagraph2En: p.bioParagraph2En || '',
          specialMessageBn: p.specialMessageBn || '',
          specialMessageEn: p.specialMessageEn || '',
          credoQuoteBn: p.credoQuoteBn || '',
          credoQuoteEn: p.credoQuoteEn || '',
          valuesJson: Array.isArray(p.valuesJson) ? p.valuesJson : [],
          visionTitleBn: p.visionTitleBn || '',
          visionTitleEn: p.visionTitleEn || '',
          visionTextBn: p.visionTextBn || '',
          visionTextEn: p.visionTextEn || '',
          visionPointsJson: Array.isArray(p.visionPointsJson) ? p.visionPointsJson : [],
          missionTitleBn: p.missionTitleBn || '',
          missionTitleEn: p.missionTitleEn || '',
          missionTextBn: p.missionTextBn || '',
          missionTextEn: p.missionTextEn || '',
          missionPointsJson: Array.isArray(p.missionPointsJson) ? p.missionPointsJson : [],
        });
        setDirty(false);
      }
    } catch {
      setError('Network error while loading candidate profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const updateField = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const handleSave = async (mode: 'draft' | 'publish') => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to save profile.');
        return;
      }
      setDirty(false);
      setHasDraft(mode === 'draft');
      notify(
        'success',
        mode === 'publish'
          ? 'Candidate profile published to live website.'
          : 'Candidate profile draft saved.'
      );
    } catch {
      notify('error', 'Server error while saving profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleMediaSelect = (asset: MediaAsset) => {
    if (pickerTarget === 'hero') {
      setForm((prev) => ({
        ...prev,
        heroPortraitUrl: asset.url,
        heroPortraitMediaId: asset.id,
      }));
      setDirty(true);
    } else if (pickerTarget === 'formal') {
      setForm((prev) => ({
        ...prev,
        formalPortraitUrl: asset.url,
        formalPortraitMediaId: asset.id,
      }));
      setDirty(true);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Candidate Profile Management"
        description="Manage bilingual candidate biography, hero messaging, portraits, vision, mission, and core values."
        actions={
          <>
            {dirty && (
              <Badge variant="warning">
                <AlertTriangle className="w-3 h-3" /> Unsaved Changes
              </Badge>
            )}
            {hasDraft && <Badge variant="brand">Draft Loaded</Badge>}
            {hasPerm('profile:edit') && (
              <Button variant="outline" onClick={() => handleSave('draft')} loading={saving}>
                <Save className="w-4 h-4" />
                Save Draft
              </Button>
            )}
            {hasPerm('profile:publish') && (
              <Button variant="primary" onClick={() => handleSave('publish')} loading={saving}>
                <Send className="w-4 h-4" />
                Publish Live
              </Button>
            )}
          </>
        }
      />

      {/* Identity & Portraits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader title="Candidate Identity & Hero Copy" subtitle="Bengali (primary public) & English fields" />
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Candidate Name (Bengali)" required value={form.nameBn} onChange={(e) => updateField('nameBn', e.target.value)} />
            <Input label="Candidate Name (English)" required value={form.nameEn} onChange={(e) => updateField('nameEn', e.target.value)} />
            <Input label="Designation (Bengali)" required value={form.designationBn} onChange={(e) => updateField('designationBn', e.target.value)} />
            <Input label="Designation (English)" value={form.designationEn} onChange={(e) => updateField('designationEn', e.target.value)} />
            <Input label="Location (Bengali)" required value={form.locationBn} onChange={(e) => updateField('locationBn', e.target.value)} />
            <Input label="Location (English)" value={form.locationEn} onChange={(e) => updateField('locationEn', e.target.value)} />
            <Input label="Campaign Slogan (Bengali)" required value={form.themeBn} onChange={(e) => updateField('themeBn', e.target.value)} />
            <Input label="Campaign Slogan (English)" value={form.themeEn} onChange={(e) => updateField('themeEn', e.target.value)} />
            <Input label="Hero Eyebrow Badge (Bengali)" required value={form.eyebrowBn} onChange={(e) => updateField('eyebrowBn', e.target.value)} />
            <Input label="Hero Eyebrow Badge (English)" value={form.eyebrowEn} onChange={(e) => updateField('eyebrowEn', e.target.value)} />
            <Input label="Hero Headline Line 1 (Bengali)" required value={form.heroHeadlineBn} onChange={(e) => updateField('heroHeadlineBn', e.target.value)} />
            <Input label="Hero Headline Accent (Bengali)" required value={form.heroHeadlineAccentBn} onChange={(e) => updateField('heroHeadlineAccentBn', e.target.value)} />
            <div className="sm:col-span-2">
              <Textarea label="Hero Supporting Statement (Bengali)" rows={3} required value={form.heroSupportBn} onChange={(e) => updateField('heroSupportBn', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Hero Supporting Statement (English)" rows={2} value={form.heroSupportEn} onChange={(e) => updateField('heroSupportEn', e.target.value)} />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Profile Photographs" subtitle="Linked with Media Library" />
          <div className="p-5 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#3D405C] dark:text-slate-200">
                Hero Pop-out Portrait (Transparent PNG recommended)
              </p>
              <div className="aspect-[4/3] rounded-lg border border-[#E6E6F2] dark:border-[#26244C] bg-[#003B24] overflow-hidden flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.heroPortraitUrl} alt="Hero Portrait" className="h-full object-contain" />
              </div>
              <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerTarget('hero')}>
                <ImageIcon className="w-4 h-4" /> Change Hero Portrait
              </Button>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#E6E6F2] dark:border-[#26244C]">
              <p className="text-xs font-semibold text-[#3D405C] dark:text-slate-200">
                Official Formal Portrait (About & Emblem)
              </p>
              <div className="aspect-[4/3] rounded-lg border border-[#E6E6F2] dark:border-[#26244C] bg-[#EFEFF6] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.formalPortraitUrl} alt="Formal Portrait" className="w-full h-full object-cover object-top" />
              </div>
              <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerTarget('formal')}>
                <ImageIcon className="w-4 h-4" /> Change Formal Portrait
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Biography & Values */}
      <Card>
        <CardHeader title="Candidate Biography & Core Values" subtitle="Displayed in the Candidate Introduction section" />
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Bio Heading (Bengali)" required value={form.bioHeadingBn} onChange={(e) => updateField('bioHeadingBn', e.target.value)} />
            <Input label="Bio Heading (English)" value={form.bioHeadingEn} onChange={(e) => updateField('bioHeadingEn', e.target.value)} />
            <Input label="Bio Subheading (Bengali)" value={form.bioSubtitleBn} onChange={(e) => updateField('bioSubtitleBn', e.target.value)} />
            <Input label="Credo Quote (Bengali)" value={form.credoQuoteBn} onChange={(e) => updateField('credoQuoteBn', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Textarea label="Biography Paragraph 1 (Bengali)" rows={4} required value={form.bioTextBn} onChange={(e) => updateField('bioTextBn', e.target.value)} />
            <Textarea label="Biography Paragraph 2 (Bengali)" rows={4} required value={form.bioParagraph2Bn} onChange={(e) => updateField('bioParagraph2Bn', e.target.value)} />
            <Textarea label="Biography Paragraph 1 (English)" rows={3} value={form.bioTextEn} onChange={(e) => updateField('bioTextEn', e.target.value)} />
            <Textarea label="Special Message (Bengali)" rows={3} value={form.specialMessageBn} onChange={(e) => updateField('specialMessageBn', e.target.value)} />
          </div>

          <div className="pt-4 border-t border-[#E6E6F2] dark:border-[#26244C]">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#71748D]">Core Values Cards</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  updateField('valuesJson', [
                    ...form.valuesJson,
                    { title: '', description: '', icon: 'Users' },
                  ])
                }
              >
                <Plus className="w-3.5 h-3.5" /> Add Value
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {form.valuesJson.map((val, idx) => (
                <div key={idx} className="p-4 rounded-lg border border-[#E6E6F2] dark:border-[#26244C] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#5969FF]">Value #{idx + 1}</span>
                    {form.valuesJson.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            'valuesJson',
                            form.valuesJson.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <Input
                    label="Title (Bengali)"
                    value={val.title}
                    onChange={(e) => {
                      const next = [...form.valuesJson];
                      next[idx] = { ...val, title: e.target.value };
                      updateField('valuesJson', next);
                    }}
                  />
                  <Textarea
                    label="Description (Bengali)"
                    rows={2}
                    value={val.description}
                    onChange={(e) => {
                      const next = [...form.valuesJson];
                      next[idx] = { ...val, description: e.target.value };
                      updateField('valuesJson', next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Vision & Mission */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Public Vision (আমাদের স্বপ্ন)" />
          <div className="p-5 space-y-4">
            <Input label="Vision Title (Bengali)" required value={form.visionTitleBn} onChange={(e) => updateField('visionTitleBn', e.target.value)} />
            <Input label="Vision Title (English)" value={form.visionTitleEn} onChange={(e) => updateField('visionTitleEn', e.target.value)} />
            <Textarea label="Vision Statement (Bengali)" rows={3} required value={form.visionTextBn} onChange={(e) => updateField('visionTextBn', e.target.value)} />
            <Textarea
              label="Vision Highlights (one per line, Bengali)"
              rows={3}
              value={form.visionPointsJson.join('\n')}
              onChange={(e) =>
                updateField(
                  'visionPointsJson',
                  e.target.value.split('\n').filter((line) => line.trim().length > 0)
                )
              }
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Public Mission (আমাদের কর্মপরিকল্পনা)" />
          <div className="p-5 space-y-4">
            <Input label="Mission Title (Bengali)" required value={form.missionTitleBn} onChange={(e) => updateField('missionTitleBn', e.target.value)} />
            <Input label="Mission Title (English)" value={form.missionTitleEn} onChange={(e) => updateField('missionTitleEn', e.target.value)} />
            <Textarea label="Mission Statement (Bengali)" rows={3} required value={form.missionTextBn} onChange={(e) => updateField('missionTextBn', e.target.value)} />
            <Textarea
              label="Mission Highlights (one per line, Bengali)"
              rows={3}
              value={form.missionPointsJson.join('\n')}
              onChange={(e) =>
                updateField(
                  'missionPointsJson',
                  e.target.value.split('\n').filter((line) => line.trim().length > 0)
                )
              }
            />
          </div>
        </Card>
      </div>

      <MediaPickerModal
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={handleMediaSelect}
        selectedId={pickerTarget === 'hero' ? form.heroPortraitMediaId : form.formalPortraitMediaId}
        category="candidate"
      />
    </div>
  );
}
