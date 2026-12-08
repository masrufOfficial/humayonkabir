'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  FileText,
  Images,
  MessageSquareText,
  MapPin,
  CalendarCheck,
  Target,
  FolderOpen,
  Clock,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Card,
  CardHeader,
  Badge,
  Button,
  Skeleton,
  ErrorBanner,
  EmptyState,
} from '@/components/ui/primitives';

interface DashboardData {
  candidate: {
    nameBn: string;
    nameEn: string;
    designationBn: string;
    designationEn: string | null;
    locationBn: string;
    locationEn: string | null;
    formalPortraitUrl: string;
    status: string;
    hasUnpublishedDraft: boolean;
    updatedAt: string;
  } | null;
  kpis: {
    publishedPages: number;
    publishedSections: number;
    publishedPriorities: number;
    totalPriorities: number;
    publishedActivities: number;
    totalActivities: number;
    totalGalleryItems: number;
    totalMedia: number;
    totalFeedback: number;
    unreviewedFeedback: number;
    totalWards: number;
    publishedWards: number;
  };
  charts: {
    feedbackByStatus: { status: string; count: number }[];
    feedbackByTopic: { topic: string; count: number }[];
    feedbackByWard: { wardNumber: number; nameEn: string; nameBn: string; count: number }[];
  };
  recentAudits: {
    id: string;
    action: string;
    module: string;
    summary: string;
    userEmail: string | null;
    createdAt: string;
  }[];
  recentSectionUpdates: {
    id: string;
    sectionKey: string;
    titleBn: string;
    titleEn: string | null;
    isPublished: boolean;
    hasUnpublishedDraft: boolean;
    updatedAt: string;
  }[];
}

const STATUS_COLORS: Record<string, string> = {
  NEW: '#FF407B',
  UNDER_REVIEW: '#FFC750',
  IN_PROGRESS: '#5969FF',
  RESOLVED: '#25D5F2',
  ARCHIVED: '#9FA2B8',
};

const STATUS_LABELS: Record<string, string> = {
  NEW: 'New',
  UNDER_REVIEW: 'Under Review',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  ARCHIVED: 'Archived',
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/dashboard', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to load dashboard data.');
        return;
      }
      setData(json);
    } catch {
      setError('Unable to reach server. Verify your database connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-72 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <ErrorBanner message={error || 'Dashboard unavailable.'} onRetry={loadDashboard} />;
  }

  const { candidate, kpis, charts, recentAudits, recentSectionUpdates } = data;
  const maxTopicCount = Math.max(1, ...charts.feedbackByTopic.map((t) => t.count));
  const nonZeroStatus = charts.feedbackByStatus.filter((s) => s.count > 0);
  const resolvedPct =
    kpis.totalFeedback > 0
      ? Math.round(
          ((charts.feedbackByStatus.find((s) => s.status === 'RESOLVED')?.count ?? 0) /
            kpis.totalFeedback) *
            100
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Candidate Hero Profile Card (CONCEPT Reference Layout) */}
      <Card className="overflow-hidden">
        <div className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-2 border-[#E6E6F2] dark:border-[#26244C] shrink-0 bg-[#EFEFF6]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={candidate?.formalPortraitUrl || '/images/poster.jpeg'}
                alt={candidate?.nameEn || 'Candidate'}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-bold text-[#3D405C] dark:text-white break-words">
                  {candidate?.nameEn || 'Humayun Kabir'}{' '}
                  <span className="text-sm sm:text-base font-semibold text-[#71748D] dark:text-slate-400">
                    ({candidate?.nameBn || 'হুমায়ুন কবীর'})
                  </span>
                </h1>
                <Badge variant={candidate?.hasUnpublishedDraft ? 'warning' : 'success'}>
                  {candidate?.hasUnpublishedDraft ? 'Draft Pending' : 'Live Published'}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71748D] dark:text-slate-400 mt-1.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#5969FF] shrink-0" />
                  {candidate?.locationEn || 'Bonpara Pourashava, Baraigram, Natore'}
                </span>
                <span className="hidden sm:inline">•</span>
                <span>{candidate?.designationEn || 'Mayoral Candidate, Bonpara Pourashava'}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                <span className="px-2.5 py-0.5 rounded bg-[#EFEFF6] dark:bg-[#242849] text-[#71748D] dark:text-slate-300 text-[11px] font-medium">
                  Bonpara Pourashava
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#EFEFF6] dark:bg-[#242849] text-[#71748D] dark:text-slate-300 text-[11px] font-medium">
                  Wards 01–09
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#EFEFF6] dark:bg-[#242849] text-[#71748D] dark:text-slate-300 text-[11px] font-medium">
                  Bengali & English CMS
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={loadDashboard}>
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </Button>
            <Link href="/admin/profile">
              <Button variant="primary" size="sm">
                Edit Profile
              </Button>
            </Link>
            <Link href="/" target="_blank">
              <Button variant="secondary" size="sm">
                <ExternalLink className="w-3.5 h-3.5" />
                Live Site
              </Button>
            </Link>
          </div>
        </div>

        {/* Horizontal Metrics Strip (Clean Hairline Grid Across 2/3/6 Columns) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-[#E6E6F2] dark:bg-[#26244C] border-t border-[#E6E6F2] dark:border-[#26244C]">
          {[
            { icon: FileText, color: 'text-[#25D5F2]', label: 'Published Pages', val: kpis.publishedPages },
            { icon: Target, color: 'text-[#5969FF]', label: 'Priorities', val: `${kpis.publishedPriorities}/${kpis.totalPriorities}` },
            { icon: CalendarCheck, color: 'text-emerald-500', label: 'Activities', val: kpis.publishedActivities },
            { icon: Images, color: 'text-[#FF407B]', label: 'Gallery Items', val: kpis.totalGalleryItems },
            { icon: FolderOpen, color: 'text-[#FFC750]', label: 'Media Assets', val: kpis.totalMedia },
            { icon: MapPin, color: 'text-[#5969FF]', label: 'Published Wards', val: `${kpis.publishedWards}/${kpis.totalWards}` },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white dark:bg-[#151332] px-3.5 py-3.5 flex items-center justify-start sm:justify-center gap-2.5"
              >
                <Icon className={`w-4 h-4 shrink-0 ${stat.color}`} />
                <div className="min-w-0">
                  <span className="text-sm font-bold text-[#3D405C] dark:text-white block leading-none">
                    {stat.val}
                  </span>
                  <span className="text-[11px] text-[#71748D] dark:text-slate-400 block truncate mt-0.5">
                    {stat.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 4 KPI Cards Row (Exact CONCEPT Pastel Circle Icon Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <Card className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#71748D] dark:text-slate-400">
              Published Sections
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#3D405C] dark:text-white mt-1.5">
              {kpis.publishedSections}
            </p>
            <p className="text-[11px] text-[#71748D] mt-1">
              Across {kpis.publishedPages} live page(s)
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#DDF7FA] dark:bg-[#25D5F2]/15 text-[#25D5F2] flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#71748D] dark:text-slate-400">
              Total Civic Feedback
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#3D405C] dark:text-white mt-1.5">
              {kpis.totalFeedback}
            </p>
            <p className="text-[11px] text-[#5969FF] font-medium mt-1">
              {kpis.unreviewedFeedback} unreviewed
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#E5E8FF] dark:bg-[#5969FF]/15 text-[#5969FF] flex items-center justify-center shrink-0">
            <MessageSquareText className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#71748D] dark:text-slate-400">
              Campaign Activities
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#3D405C] dark:text-white mt-1.5">
              {kpis.publishedActivities}
            </p>
            <p className="text-[11px] text-[#71748D] mt-1">
              {kpis.totalGalleryItems} gallery images
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#FFE6EE] dark:bg-[#FF407B]/15 text-[#FF407B] flex items-center justify-center shrink-0">
            <Images className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#71748D] dark:text-slate-400">
              Managed Wards
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-[#3D405C] dark:text-white mt-1.5">
              {kpis.totalWards}
            </p>
            <p className="text-[11px] text-[#71748D] mt-1">
              Wards 01–09 ({kpis.publishedWards} published)
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#FFF4DE] dark:bg-[#FFC750]/15 text-[#FFC750] flex items-center justify-center shrink-0">
            <MapPin className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* 3 Analytics Charts Row (CONCEPT Donut + Pink Progress Bars + Indigo Horizontal Bars) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Chart 1: Feedback by Status Donut */}
        <Card className="min-w-0">
          <CardHeader title="Feedback by Status" subtitle="Real database breakdown" />
          <div className="p-5">
            {kpis.totalFeedback === 0 ? (
              <EmptyState
                title="No feedback submissions yet"
                description="Live status distribution will populate automatically as citizens submit feedback."
              />
            ) : (
              <>
                <div className="h-52 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={nonZeroStatus}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={56}
                        outerRadius={82}
                        paddingAngle={2}
                      >
                        {nonZeroStatus.map((entry) => (
                          <Cell
                            key={entry.status}
                            fill={STATUS_COLORS[entry.status] || '#5969FF'}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          value,
                          STATUS_LABELS[name] || name,
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xs font-semibold text-[#5969FF]">Resolved</span>
                    <span className="text-xl font-extrabold text-[#3D405C] dark:text-white">
                      {resolvedPct}%
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#E6E6F2] dark:border-[#26244C]">
                  {charts.feedbackByStatus.map((s) => (
                    <div key={s.status} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-[#71748D] dark:text-slate-300">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: STATUS_COLORS[s.status] }}
                        />
                        {STATUS_LABELS[s.status]}
                      </span>
                      <span className="font-bold text-[#3D405C] dark:text-white">{s.count}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Chart 2: Feedback by Topic (Pink Horizontal Progress Bars) */}
        <Card className="min-w-0">
          <CardHeader title="Feedback by Topic" subtitle="Top citizen concerns" />
          <div className="p-5">
            {charts.feedbackByTopic.length === 0 ? (
              <EmptyState
                title="No topic data yet"
                description="Submitted citizen proposals grouped by topic will appear here."
              />
            ) : (
              <div className="space-y-4">
                {charts.feedbackByTopic.map((item) => {
                  const pct = Math.round((item.count / maxTopicCount) * 100);
                  return (
                    <div key={item.topic} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#3D405C] dark:text-slate-200 truncate pr-2">
                          {item.topic}
                        </span>
                        <span className="font-bold text-[#71748D] dark:text-slate-300 shrink-0">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#EFEFF6] dark:bg-[#242849] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#FF407B] transition-all duration-500"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Chart 3: Feedback by Ward (Indigo Horizontal Bar Chart) */}
        <Card className="min-w-0">
          <CardHeader title="Feedback by Ward" subtitle="Wards 01–09 distribution" />
          <div className="p-5">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={charts.feedbackByWard}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6E6F2" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#71748D' }} />
                  <YAxis
                    type="category"
                    dataKey="nameEn"
                    width={62}
                    tick={{ fontSize: 11, fill: '#71748D' }}
                  />
                  <Tooltip />
                  <Bar dataKey="count" name="Submissions" fill="#5969FF" radius={[0, 4, 4, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom 2-Column Tables: Recent Admin Activities & Recent Content Updates */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card>
          <CardHeader
            title="Recent Administrative Activities"
            subtitle="Immutable audit trail"
            action={
              <Link href="/admin/audit-logs" className="text-xs font-semibold text-[#5969FF] hover:underline">
                View all
              </Link>
            }
          />
          <div className="divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
            {recentAudits.length === 0 ? (
              <EmptyState title="No administrative actions recorded yet" />
            ) : (
              recentAudits.map((log) => (
                <div key={log.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="brand">{log.module}</Badge>
                      <span className="text-xs font-semibold text-[#3D405C] dark:text-slate-100">
                        {log.action}
                      </span>
                    </div>
                    <p className="text-xs text-[#71748D] dark:text-slate-400 mt-1">
                      {log.summary}
                    </p>
                    <p className="text-[11px] text-[#9FA2B8] mt-0.5">{log.userEmail || 'System'}</p>
                  </div>
                  <span className="text-[11px] text-[#9FA2B8] whitespace-nowrap flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(log.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Content Updates"
            subtitle="Homepage managed sections"
            action={
              <Link href="/admin/content" className="text-xs font-semibold text-[#5969FF] hover:underline">
                Manage content
              </Link>
            }
          />
          <div className="divide-y divide-[#E6E6F2] dark:divide-[#26244C]">
            {recentSectionUpdates.length === 0 ? (
              <EmptyState title="No content sections configured" />
            ) : (
              recentSectionUpdates.map((sec) => (
                <div key={sec.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#3D405C] dark:text-slate-100 truncate">
                      {sec.titleEn || sec.sectionKey}
                    </p>
                    <p className="text-xs text-[#71748D] dark:text-slate-400 truncate">
                      {sec.titleBn}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {sec.hasUnpublishedDraft && <Badge variant="warning">Draft</Badge>}
                    <Badge variant={sec.isPublished ? 'success' : 'default'}>
                      {sec.isPublished ? 'Published' : 'Hidden'}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
