import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { handleApiError, requireApiAuth } from '@/lib/auth/guards';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await requireApiAuth(req, 'dashboard:view');

    const [
      candidate,
      publishedPages,
      publishedSections,
      totalPriorities,
      publishedPriorities,
      publishedActivities,
      totalActivities,
      totalGalleryItems,
      totalMedia,
      totalFeedback,
      unreviewedFeedback,
      totalWards,
      publishedWards,
      feedbackByStatusRaw,
      feedbackByTopicRaw,
      wardsWithFeedback,
      recentAudits,
      recentSectionUpdates,
    ] = await Promise.all([
      prisma.candidateProfile.findUnique({ where: { slug: 'primary' } }),
      prisma.page.count({ where: { status: 'PUBLISHED' } }),
      prisma.contentSection.count({ where: { isPublished: true } }),
      prisma.developmentPriority.count(),
      prisma.developmentPriority.count({ where: { isPublished: true } }),
      prisma.activity.count({ where: { isPublished: true } }),
      prisma.activity.count(),
      prisma.galleryItem.count(),
      prisma.media.count(),
      prisma.civicFeedback.count(),
      prisma.civicFeedback.count({ where: { status: 'NEW' } }),
      prisma.ward.count(),
      prisma.ward.count({ where: { isPublished: true } }),
      prisma.civicFeedback.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      prisma.civicFeedback.groupBy({
        by: ['topic'],
        _count: { _all: true },
        orderBy: { _count: { topic: 'desc' } },
        take: 6,
      }),
      prisma.ward.findMany({
        orderBy: { wardNumber: 'asc' },
        select: {
          id: true,
          wardNumber: true,
          nameEn: true,
          nameBn: true,
          _count: { select: { feedbackSubmissions: true } },
        },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { user: { select: { name: true, email: true } } },
      }),
      prisma.contentSection.findMany({
        orderBy: { updatedAt: 'desc' },
        take: 6,
        select: {
          id: true,
          sectionKey: true,
          titleBn: true,
          titleEn: true,
          isPublished: true,
          hasUnpublishedDraft: true,
          updatedAt: true,
        },
      }),
    ]);

    const statusOrder = ['NEW', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED'] as const;
    const statusMap = new Map(feedbackByStatusRaw.map((r) => [r.status, r._count._all]));
    const feedbackByStatus = statusOrder.map((status) => ({
      status,
      count: statusMap.get(status) ?? 0,
    }));

    const feedbackByTopic = feedbackByTopicRaw.map((r) => ({
      topic: r.topic,
      count: r._count._all,
    }));

    const feedbackByWard = wardsWithFeedback.map((w) => ({
      wardNumber: w.wardNumber,
      nameEn: w.nameEn,
      nameBn: w.nameBn,
      count: w._count.feedbackSubmissions,
    }));

    return NextResponse.json({
      candidate: candidate
        ? {
            nameBn: candidate.nameBn,
            nameEn: candidate.nameEn,
            designationBn: candidate.designationBn,
            designationEn: candidate.designationEn,
            locationBn: candidate.locationBn,
            locationEn: candidate.locationEn,
            formalPortraitUrl: candidate.formalPortraitUrl,
            status: candidate.status,
            hasUnpublishedDraft: candidate.hasUnpublishedDraft,
            updatedAt: candidate.updatedAt,
          }
        : null,
      kpis: {
        publishedPages,
        publishedSections,
        publishedPriorities,
        totalPriorities,
        publishedActivities,
        totalActivities,
        totalGalleryItems,
        totalMedia,
        totalFeedback,
        unreviewedFeedback,
        totalWards,
        publishedWards,
      },
      charts: {
        feedbackByStatus,
        feedbackByTopic,
        feedbackByWard,
      },
      recentAudits,
      recentSectionUpdates,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
