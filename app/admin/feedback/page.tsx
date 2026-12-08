'use client';

import React, { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Download,
  Eye,
  Trash2,
  Send,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  PageHeader,
  Modal,
  ConfirmDialog,
  Skeleton,
  EmptyState,
  ErrorBanner,
} from '@/components/ui/primitives';
import { useAdmin } from '@/components/admin/AdminContext';

interface FeedbackSummary {
  id: string;
  citizenName: string;
  areaText: string;
  contactInfo: string | null;
  topic: string;
  category: string | null;
  message: string;
  status: 'NEW' | 'UNDER_REVIEW' | 'IN_PROGRESS' | 'RESOLVED' | 'ARCHIVED';
  retentionDeleteAt: string | null;
  createdAt: string;
  ward: { id: string; wardNumber: number; nameBn: string; nameEn: string } | null;
  _count?: { notes: number };
}

interface FeedbackDetail extends FeedbackSummary {
  notes: {
    id: string;
    note: string;
    createdAt: string;
    author: { id: string; name: string; email: string };
  }[];
}

const STATUSES = ['NEW', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'] as const;

const STATUS_BADGE: Record<string, 'danger' | 'warning' | 'brand' | 'success' | 'default'> = {
  NEW: 'danger',
  UNDER_REVIEW: 'warning',
  IN_PROGRESS: 'brand',
  RESOLVED: 'success',
  ARCHIVED: 'default',
};

function FeedbackContent() {
  const searchParams = useSearchParams();
  const { notify, hasPerm } = useAdmin();

  const [items, setItems] = useState<FeedbackSummary[]>([]);
  const [wards, setWards] = useState<{ id: string; wardNumber: number; nameBn: string; nameEn: string }[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [wardFilter, setWardFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  const [detail, setDetail] = useState<FeedbackDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FeedbackSummary | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      qs.set('page', String(page));
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter) qs.set('status', statusFilter);
      if (wardFilter) qs.set('wardId', wardFilter);
      if (fromDate) qs.set('from', fromDate);
      if (toDate) qs.set('to', toDate);

      const res = await fetch(`/api/admin/feedback?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load civic feedback.');
        return;
      }
      setItems(data.items || []);
      setWards(data.wards || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setError('Failed to load feedback records.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, wardFilter, fromDate, toDate]);

  useEffect(() => {
    load();
  }, [load]);

  const openDetail = useCallback(async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setDetail(data.item);
      }
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    const selected = searchParams.get('selected');
    if (selected) openDetail(selected);
  }, [searchParams, openDetail]);

  const updateStatus = async (id: string, nextStatus: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to update status.');
        return;
      }
      setDetail(data.item);
      notify('success', `Feedback marked as ${nextStatus.replace('_', ' ')}.`);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || !noteText.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/feedback/${detail.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: noteText }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('error', data.error || 'Failed to add note.');
        return;
      }
      setDetail((prev) => (prev ? { ...prev, notes: [data.note, ...prev.notes] } : prev));
      setNoteText('');
      notify('success', 'Internal administrative note saved.');
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/feedback/${deleteTarget.id}`, { method: 'DELETE' });
      if (res.ok) {
        notify('success', 'Feedback submission permanently deleted.');
        setDeleteTarget(null);
        if (detail?.id === deleteTarget.id) setDetail(null);
        await load();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const qs = new URLSearchParams();
    if (statusFilter) qs.set('status', statusFilter);
    if (wardFilter) qs.set('wardId', wardFilter);
    window.location.href = `/api/admin/feedback/export?${qs.toString()}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Civic Feedback Management"
        description="Review, categorize, triage, and manage citizen submissions with strict privacy and data-retention controls."
        actions={
          hasPerm('feedback:export') && (
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4" /> Export CSV
            </Button>
          )
        }
      />

      {/* Privacy Notice Banner */}
      <div className="rounded-lg border border-[#E6E6F2] dark:border-[#26244C] bg-white dark:bg-[#151332] px-4 py-3 flex items-start gap-3 text-xs text-[#71748D] dark:text-slate-300">
        <ShieldAlert className="w-4 h-4 text-[#5969FF] shrink-0 mt-0.5" />
        <span>
          <strong>Privacy Compliance:</strong> Citizen contact details are restricted to authorized personnel only, excluded from public APIs and default CSV exports, and governed by retention deletion dates. Do not create political profiles or share personal information externally.
        </span>
      </div>

      {/* Filters */}
      <Card className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative sm:col-span-2 lg:col-span-2">
          <Search className="w-4 h-4 text-[#71748D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, area, topic, or message..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
        <select
          value={wardFilter}
          onChange={(e) => {
            setWardFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
        >
          <option value="">All Wards</option>
          {wards.map((w) => (
            <option key={w.id} value={w.id}>{w.nameEn} ({w.nameBn})</option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-1">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            aria-label="From Date"
            title="From Date"
            className="w-full min-w-0 px-2 py-2 text-xs rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            aria-label="To Date"
            title="To Date"
            className="w-full min-w-0 px-2 py-2 text-xs rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
          />
        </div>
      </Card>

      {loading ? (
        <Skeleton className="h-80 w-full" />
      ) : error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <Card>
          <EmptyState
            title="No civic feedback submissions match your filters"
            description="Citizen submissions from the public portal will appear here automatically."
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          {/* Mobile Card List */}
          <div className="md:hidden divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
            {items.map((item) => (
              <div key={item.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#3D405C] dark:text-white truncate">
                      {item.citizenName}
                    </p>
                    <p className="text-xs text-[#71748D] truncate">
                      {item.ward ? `${item.ward.nameEn} • ` : ''}{item.areaText}
                    </p>
                  </div>
                  <Badge variant={STATUS_BADGE[item.status]}>{item.status.replace('_', ' ')}</Badge>
                </div>
                <p className="text-xs font-semibold text-[#5969FF]">{item.topic}</p>
                <p className="text-xs text-[#71748D] dark:text-slate-300 line-clamp-2">{item.message}</p>
                <div className="pt-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#9FA2B8]">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => openDetail(item.id)}>
                      <Eye className="w-3.5 h-3.5" /> Inspect
                    </Button>
                    {hasPerm('feedback:delete') && (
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
                  <th className="py-3.5 px-5">Citizen & Area</th>
                  <th className="py-3.5 px-4">Topic</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E6F2] dark:divide-[#26244C] text-sm">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#3D405C] dark:text-white">{item.citizenName}</p>
                      <p className="text-xs text-[#71748D]">
                        {item.ward ? `${item.ward.nameEn} • ` : ''}{item.areaText}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-semibold text-[#3D405C] dark:text-slate-200">{item.topic}</p>
                      <p className="text-xs text-[#71748D] line-clamp-1 max-w-md">{item.message}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge variant={STATUS_BADGE[item.status]}>{item.status.replace('_', ' ')}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#71748D] whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-1.5">
                      <Button variant="outline" size="sm" onClick={() => openDetail(item.id)}>
                        <Eye className="w-3.5 h-3.5" /> Inspect
                      </Button>
                      {hasPerm('feedback:delete') && (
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

          <div className="px-5 py-3 border-t border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between text-xs text-[#71748D]">
            <span>Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </Button>
              <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Detail & Triage Modal */}
      <Modal
        open={Boolean(detail) || detailLoading}
        onClose={() => setDetail(null)}
        title={detail ? `Feedback #${detail.id.slice(-8).toUpperCase()}` : 'Loading...'}
        subtitle={detail ? `Submitted on ${new Date(detail.createdAt).toLocaleString()}` : undefined}
      >
        {detailLoading || !detail ? (
          <Skeleton className="h-48 w-full" />
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F7F7FC] dark:bg-[#0E0C28] p-4 rounded-lg border border-[#E6E6F2] dark:border-[#26244C]">
              <div>
                <span className="text-[#71748D] block">Citizen Name</span>
                <strong className="text-sm text-[#3D405C] dark:text-white">{detail.citizenName}</strong>
              </div>
              <div>
                <span className="text-[#71748D] block">Ward / Area</span>
                <strong className="text-sm text-[#3D405C] dark:text-white">
                  {detail.ward ? `${detail.ward.nameEn} (${detail.ward.nameBn}) — ` : ''}
                  {detail.areaText}
                </strong>
              </div>
              <div>
                <span className="text-[#71748D] block">Topic</span>
                <strong className="text-[#3D405C] dark:text-white">{detail.topic}</strong>
              </div>
              <div>
                <span className="text-[#71748D] block">Contact Info (Restricted PII)</span>
                <strong className="text-[#3D405C] dark:text-white">{detail.contactInfo || 'Not provided'}</strong>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#71748D] mb-1.5">
                Citizen Message / Proposal
              </h4>
              <div className="p-4 rounded-lg border border-[#E6E6F2] dark:border-[#26244C] text-sm leading-relaxed whitespace-pre-wrap">
                {detail.message}
              </div>
            </div>

            {hasPerm('feedback:edit') && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E6F2] dark:border-[#26244C]">
                <span className="text-xs font-semibold text-[#3D405C] dark:text-slate-200">
                  Administrative Status:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((st) => (
                    <Button
                      key={st}
                      size="sm"
                      variant={detail.status === st ? 'primary' : 'outline'}
                      disabled={saving}
                      onClick={() => updateStatus(detail.id, st)}
                    >
                      {st.replace('_', ' ')}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Internal Administrative Notes */}
            <div className="pt-3 border-t border-[#E6E6F2] dark:border-[#26244C] space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#71748D]">
                Internal Administrative Notes ({detail.notes.length})
              </h4>

              {hasPerm('feedback:edit') && (
                <form onSubmit={addNote} className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Add internal review note (not visible publicly)..."
                    className="flex-1 px-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
                  />
                  <Button type="submit" size="sm" loading={saving}>
                    <Send className="w-3.5 h-3.5" /> Add Note
                  </Button>
                </form>
              )}

              <div className="space-y-2 max-h-48 overflow-y-auto">
                {detail.notes.length === 0 ? (
                  <p className="text-xs text-[#71748D]">No internal notes recorded yet.</p>
                ) : (
                  detail.notes.map((n) => (
                    <div key={n.id} className="p-3 rounded-md bg-[#F7F7FC] dark:bg-[#0E0C28] text-xs">
                      <div className="flex justify-between text-[11px] text-[#71748D] mb-1">
                        <span className="font-semibold text-[#3D405C] dark:text-slate-200">{n.author.name}</span>
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-[#3D405C] dark:text-slate-300">{n.note}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Civic Feedback Record"
        message={`Permanently delete feedback from "${deleteTarget?.citizenName}" for data-retention/privacy compliance? This cannot be undone.`}
        confirmLabel="Permanently Delete"
        loading={saving}
      />
    </div>
  );
}

export default function CivicFeedbackPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <FeedbackContent />
    </Suspense>
  );
}
