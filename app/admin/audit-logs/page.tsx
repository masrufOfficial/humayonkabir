'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Search, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  PageHeader,
  Skeleton,
  EmptyState,
  ErrorBanner,
} from '@/components/ui/primitives';

interface AuditRecord {
  id: string;
  userId: string | null;
  userEmail: string | null;
  action: string;
  module: string;
  recordId: string | null;
  summary: string;
  ipAddress: string | null;
  createdAt: string;
  user: { name: string; email: string } | null;
}

const MODULES = [
  'all',
  'auth',
  'profile',
  'content',
  'priorities',
  'activities',
  'gallery',
  'feedback',
  'wards',
  'contact',
  'media',
  'users',
  'roles',
  'settings',
];

export default function AuditLogsPage() {
  const [items, setItems] = useState<AuditRecord[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [modFilter, setModFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({ page: String(page), module: modFilter });
      if (search.trim()) qs.set('search', search.trim());
      const res = await fetch(`/api/admin/audit-logs?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load audit logs.');
        return;
      }
      setItems(data.items || []);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setError('Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [page, modFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        description="Immutable, append-only security log of administrative operations across all modules."
      />

      <div className="rounded-lg border border-[#E6E6F2] dark:border-[#26244C] bg-white dark:bg-[#151332] px-4 py-3 flex items-center gap-2.5 text-xs text-[#71748D] dark:text-slate-300">
        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
        <span>Audit logs are read-only and protected against modification or deletion via API.</span>
      </div>

      <Card className="p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#71748D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search action, actor email, record ID, or summary..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
          />
        </div>
        <select
          value={modFilter}
          onChange={(e) => {
            setModFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-sm rounded-md border border-[#D8DAE8] dark:border-[#32305E] bg-white dark:bg-[#0E0C28]"
        >
          {MODULES.map((m) => (
            <option key={m} value={m}>{m === 'all' ? 'All Modules' : m}</option>
          ))}
        </select>
      </Card>

      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <Card><EmptyState title="No audit log entries match your query" /></Card>
      ) : (
        <Card className="overflow-hidden">
          {/* Mobile Timeline Cards */}
          <div className="md:hidden divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
            {items.map((log) => (
              <div key={log.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="brand">{log.module}</Badge>
                    <span className="text-xs font-bold text-[#3D405C] dark:text-white">{log.action}</span>
                  </div>
                  <span className="text-[11px] text-[#9FA2B8] whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-[#3D405C] dark:text-slate-300 break-words">{log.summary}</p>
                <div className="flex items-center justify-between text-[11px] text-[#71748D] pt-1">
                  <span className="truncate">{log.userEmail || 'System'}</span>
                  {log.recordId && <span className="font-mono shrink-0">{log.recordId.slice(0, 10)}</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E6F2] dark:border-[#26244C] text-[11px] font-bold uppercase tracking-wider text-[#71748D]">
                  <th className="py-3.5 px-5">Timestamp</th>
                  <th className="py-3.5 px-4">Administrator</th>
                  <th className="py-3.5 px-4">Module / Action</th>
                  <th className="py-3.5 px-4">Change Summary</th>
                  <th className="py-3.5 px-5">Record ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E6F2] dark:divide-[#26244C] text-xs">
                {items.map((log) => (
                  <tr key={log.id} className="hover:bg-[#F7F7FC] dark:hover:bg-[#1F1D42]">
                    <td className="py-3 px-5 whitespace-nowrap text-[#71748D]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#3D405C] dark:text-white">
                        {log.user?.name || 'System'}
                      </p>
                      <p className="text-[11px] text-[#71748D]">{log.userEmail || '—'}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="brand">{log.module}</Badge>
                        <span className="font-semibold text-[#3D405C] dark:text-slate-200">{log.action}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#3D405C] dark:text-slate-300 max-w-md">
                      {log.summary}
                    </td>
                    <td className="py-3 px-5 font-mono text-[11px] text-[#71748D]">
                      {log.recordId ? log.recordId.slice(0, 14) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-3 border-t border-[#E6E6F2] dark:border-[#26244C] flex items-center justify-between text-xs text-[#71748D]">
            <span>Page {pagination.page} of {pagination.totalPages} ({pagination.total} events)</span>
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
    </div>
  );
}
