import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/db/prisma';
import {
  CAMPAIGN_DATA,
  DEVELOPMENT_PRIORITIES,
  CONTRIBUTIONS_DATA,
} from '@/data/campaignData';

export interface PublicSiteData {
  profile: {
    nameBn: string;
    nameEn: string;
    designationBn: string;
    locationBn: string;
    themeBn: string;
    eyebrowBn: string;
    heroHeadlineBn: string;
    heroHeadlineAccentBn: string;
    heroSupportBn: string;
    heroPortraitUrl: string;
    formalPortraitUrl: string;
    bioHeadingBn: string;
    bioSubtitleBn: string;
    bioTextBn: string;
    bioParagraph2Bn: string;
    specialMessageBn: string;
    credoQuoteBn: string;
    values: { title: string; description: string; icon: string }[];
    visionTitleBn: string;
    visionTextBn: string;
    visionPoints: string[];
    missionTitleBn: string;
    missionTextBn: string;
    missionPoints: string[];
  };
  contact: {
    candidateNameBn: string;
    officeTitleBn: string;
    officeSubtitleBn: string;
    officeAddressBn: string;
    officeHoursBn: string;
    officeInfoBn: string;
    phone: string;
    phoneDisplay: string;
    emergencyHotline: string | null;
    email: string;
    whatsapp: string;
    googleMapsUrl: string | null;
    facebookUrl: string;
    youtubeUrl: string;
  };
  sections: Record<
    string,
    {
      titleBn: string;
      subtitleBn: string | null;
      badgeBn: string | null;
      bodyBn: string | null;
      isPublished: boolean;
    }
  >;
  priorities: {
    id: string;
    titleBn: string;
    descriptionBn: string;
    icon: string;
    detailsBn: string[];
    imageUrl: string | null;
  }[];
  activities: {
    id: string;
    titleBn: string;
    dateLabelBn: string;
    locationBn: string;
    categoryBn: string;
    descriptionBn: string;
    detailsBn: string;
    statusTextBn: string;
    isVerified: boolean;
    imageUrl: string | null;
  }[];
  gallery: {
    id: string;
    titleBn: string;
    descriptionBn: string | null;
    categoryNameBn: string;
    imageUrl: string;
    altTextBn: string | null;
  }[];
  wards: {
    id: string;
    wardNumber: number;
    nameBn: string;
    nameEn: string;
    descriptionBn: string | null;
    infoBn: string | null;
    publicServicesBn: string | null;
    imageUrl: string | null;
  }[];
  privacyNoticeBn: string;
  source: 'database' | 'fallback';
}

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnNumber(num: number): string {
  return String(num)
    .padStart(2, '0')
    .split('')
    .map((d) => BENGALI_DIGITS[Number(d)] ?? d)
    .join('');
}

export function getFallbackPublicSiteData(): PublicSiteData {
  return {
    profile: {
      nameBn: CAMPAIGN_DATA.name,
      nameEn: CAMPAIGN_DATA.nameEn,
      designationBn: CAMPAIGN_DATA.designation,
      locationBn: CAMPAIGN_DATA.location,
      themeBn: CAMPAIGN_DATA.theme,
      eyebrowBn: 'আসন্ন পৌরসভা নির্বাচন ২০২৭ • পরিবর্তনের প্রত্যয়',
      heroHeadlineBn: CAMPAIGN_DATA.heroHeadline,
      heroHeadlineAccentBn: CAMPAIGN_DATA.heroHeadlineAccent,
      heroSupportBn: CAMPAIGN_DATA.heroSupport,
      heroPortraitUrl: CAMPAIGN_DATA.heroPortrait,
      formalPortraitUrl: CAMPAIGN_DATA.formalPortrait,
      bioHeadingBn: CAMPAIGN_DATA.bioHeading,
      bioSubtitleBn: 'জনপ্রতিনিধিত্ব নয়, একজন সেবক হিসেবে বনপাড়ার মানুষের পাশে থাকতে চাই',
      bioTextBn: CAMPAIGN_DATA.bioText,
      bioParagraph2Bn: CAMPAIGN_DATA.bioParagraph2,
      specialMessageBn:
        'বনপাড়া একটি সম্ভাবনাময় পৌরসভা। সঠিক পরিকল্পনা, স্বচ্ছ বাজেট বণ্টন এবং আধুনিক জনসেবা প্ল্যাটফর্মের মাধ্যমে এটিকে উত্তরবঙ্গের অন্যতম মডেল পৌরসভায় রূপান্তর করা সম্ভব।',
      credoQuoteBn: 'বনপাড়ার উন্নয়ন হবে প্রতিটি নাগরিকের মতামত ও সম্মানের ভিত্তিতে।',
      values: CAMPAIGN_DATA.values,
      visionTitleBn: CAMPAIGN_DATA.vision.title,
      visionTextBn: CAMPAIGN_DATA.vision.text,
      visionPoints: [
        'পরিচ্ছন্ন ও পরিবেশবান্ধব সবুজ পৌর চত্বর',
        'দ্রুত ও নির্ভরযোগ্য ডিজিটাল নাগরিকসেবা',
        'সকল উন্নয়নমূলক কাজে নাগরিক অংশগ্রহণ',
      ],
      missionTitleBn: CAMPAIGN_DATA.mission.title,
      missionTextBn: CAMPAIGN_DATA.mission.text,
      missionPoints: [
        'জবাবদিহিমূলক পৌর সেবা নিশ্চিতকরণ',
        'জরুরি নাগরিক সমস্যার অগ্রাধিকারভিত্তিক সমাধান',
        'স্থানীয় যুব ও প্রান্তিক নাগরিকদের ক্ষমতায়ন',
      ],
    },
    contact: {
      candidateNameBn: CAMPAIGN_DATA.contact.candidateName,
      officeTitleBn: 'কেন্দ্রীয় প্রচারণা কার্যালয়',
      officeSubtitleBn: 'বনপাড়া পৌরসভা নির্বাচনি হেডকোয়ার্টার',
      officeAddressBn: CAMPAIGN_DATA.contact.officeAddress,
      officeHoursBn: 'প্রতিদিন সকাল ৯:০০ টা থেকে রাত ১০:০০ টা (সার্বক্ষণিক সহায়তা হটলাইন চালু)',
      officeInfoBn:
        'নির্বাচনি প্রচার সেল, পরামর্শ গ্রহণ কেন্দ্র অথবা সরাসরি প্রার্থীর প্রতিনিধির সাথে কথা বলতে যেকোনো সময় যোগাযোগ করতে পারেন।',
      phone: CAMPAIGN_DATA.contact.phone,
      phoneDisplay: CAMPAIGN_DATA.contact.phoneDisplay,
      emergencyHotline: CAMPAIGN_DATA.contact.phone,
      email: CAMPAIGN_DATA.contact.email,
      whatsapp: CAMPAIGN_DATA.contact.whatsapp,
      googleMapsUrl: 'https://maps.google.com/?q=Bonpara+Pourashava+Natore',
      facebookUrl: CAMPAIGN_DATA.contact.facebookUrl,
      youtubeUrl: CAMPAIGN_DATA.contact.youtubeUrl,
    },
    sections: {},
    priorities: DEVELOPMENT_PRIORITIES.map((p) => ({
      id: String(p.id),
      titleBn: p.title,
      descriptionBn: p.description,
      icon: p.icon,
      detailsBn: p.details,
      imageUrl: null,
    })),
    activities: CONTRIBUTIONS_DATA.map((c) => ({
      id: String(c.id),
      titleBn: c.title,
      dateLabelBn: c.date,
      locationBn: c.location,
      categoryBn: c.category,
      descriptionBn: c.description,
      detailsBn: c.details,
      statusTextBn: c.statusText,
      isVerified: c.isVerified,
      imageUrl: c.imageUrl ?? null,
    })),
    gallery: [],
    wards: Array.from({ length: 9 }, (_, i) => {
      const n = i + 1;
      const bn = toBnNumber(n);
      return {
        id: `ward-${n}`,
        wardNumber: n,
        nameBn: `ওয়ার্ড নং ${bn}`,
        nameEn: `Ward ${String(n).padStart(2, '0')}`,
        descriptionBn: `বনপাড়া পৌরসভার ${bn} নং ওয়ার্ডের নাগরিক মতামত ও স্থানীয় অগ্রাধিকার তথ্য।`,
        infoBn: null,
        publicServicesBn: null,
        imageUrl: null,
      };
    }),
    privacyNoticeBn:
      'আপনার দেওয়া তথ্য গোপনীয়তার সাথে সংরক্ষিত থাকবে এবং শুধুমাত্র স্থানীয় পরিকল্পনা প্রণয়নে সহায়ক হিসেবে বিবেচিত হবে।',
    source: 'fallback',
  };
}

async function fetchPublicSiteDataFromDb(): Promise<PublicSiteData> {
  const fallback = getFallbackPublicSiteData();
  const [profile, contact, sections, priorities, activities, galleryItems, wards, privacySetting] =
    await Promise.all([
      prisma.candidateProfile.findUnique({ where: { slug: 'primary' } }),
      prisma.contactInfo.findUnique({ where: { slug: 'primary' } }),
      prisma.contentSection.findMany({
        where: { page: { slug: 'home' } },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.developmentPriority.findMany({
        where: { isPublished: true },
        include: { image: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.activity.findMany({
        where: { isPublished: true },
        include: { image: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.galleryItem.findMany({
        where: { isPublished: true, category: { isPublished: true } },
        include: { media: true, category: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
      prisma.ward.findMany({
        where: { isPublished: true },
        include: { image: true },
        orderBy: { wardNumber: 'asc' },
      }),
      prisma.systemSetting.findUnique({
        where: { key: 'feedback_privacy_notice_bn' },
      }),
    ]);

  const sectionMap: PublicSiteData['sections'] = {};
  for (const s of sections) {
    sectionMap[s.sectionKey] = {
      titleBn: s.titleBn,
      subtitleBn: s.subtitleBn,
      badgeBn: s.badgeBn,
      bodyBn: s.bodyBn,
      isPublished: s.isPublished,
    };
  }

  const valuesArray = Array.isArray(profile?.valuesJson)
    ? (profile.valuesJson as { title: string; description: string; icon: string }[])
    : fallback.profile.values;

  const visionPoints = Array.isArray(profile?.visionPointsJson)
    ? (profile.visionPointsJson as string[])
    : fallback.profile.visionPoints;

  const missionPoints = Array.isArray(profile?.missionPointsJson)
    ? (profile.missionPointsJson as string[])
    : fallback.profile.missionPoints;

  return {
    profile: profile
      ? {
          nameBn: profile.nameBn,
          nameEn: profile.nameEn,
          designationBn: profile.designationBn,
          locationBn: profile.locationBn,
          themeBn: profile.themeBn,
          eyebrowBn: profile.eyebrowBn,
          heroHeadlineBn: profile.heroHeadlineBn,
          heroHeadlineAccentBn: profile.heroHeadlineAccentBn,
          heroSupportBn: profile.heroSupportBn,
          heroPortraitUrl: profile.heroPortraitUrl,
          formalPortraitUrl: profile.formalPortraitUrl,
          bioHeadingBn: profile.bioHeadingBn,
          bioSubtitleBn: profile.bioSubtitleBn || fallback.profile.bioSubtitleBn,
          bioTextBn: profile.bioTextBn,
          bioParagraph2Bn: profile.bioParagraph2Bn,
          specialMessageBn: profile.specialMessageBn || fallback.profile.specialMessageBn,
          credoQuoteBn: profile.credoQuoteBn || fallback.profile.credoQuoteBn,
          values: valuesArray,
          visionTitleBn: profile.visionTitleBn,
          visionTextBn: profile.visionTextBn,
          visionPoints,
          missionTitleBn: profile.missionTitleBn,
          missionTextBn: profile.missionTextBn,
          missionPoints,
        }
      : fallback.profile,
    contact: contact
      ? {
          candidateNameBn: contact.candidateNameBn,
          officeTitleBn: contact.officeTitleBn,
          officeSubtitleBn: contact.officeSubtitleBn || fallback.contact.officeSubtitleBn,
          officeAddressBn: contact.officeAddressBn,
          officeHoursBn: contact.officeHoursBn || fallback.contact.officeHoursBn,
          officeInfoBn: contact.officeInfoBn || fallback.contact.officeInfoBn,
          phone: contact.phone,
          phoneDisplay: contact.phoneDisplay,
          emergencyHotline: contact.emergencyHotline,
          email: contact.email,
          whatsapp: contact.whatsapp || fallback.contact.whatsapp,
          googleMapsUrl: contact.googleMapsUrl,
          facebookUrl: contact.facebookUrl || fallback.contact.facebookUrl,
          youtubeUrl: contact.youtubeUrl || fallback.contact.youtubeUrl,
        }
      : fallback.contact,
    sections: sectionMap,
    priorities:
      priorities.length > 0
        ? priorities.map((p) => ({
            id: p.id,
            titleBn: p.titleBn,
            descriptionBn: p.descriptionBn,
            icon: p.icon,
            detailsBn: Array.isArray(p.detailsBn) ? (p.detailsBn as string[]) : [],
            imageUrl: p.image?.url ?? null,
          }))
        : fallback.priorities,
    activities:
      activities.length > 0
        ? activities.map((a) => ({
            id: a.id,
            titleBn: a.titleBn,
            dateLabelBn: a.dateLabelBn,
            locationBn: a.locationBn,
            categoryBn: a.categoryBn,
            descriptionBn: a.descriptionBn,
            detailsBn: a.detailsBn,
            statusTextBn: a.statusTextBn,
            isVerified: a.isVerified,
            imageUrl: a.image?.url ?? null,
          }))
        : fallback.activities,
    gallery: galleryItems.map((g) => ({
      id: g.id,
      titleBn: g.titleBn,
      descriptionBn: g.descriptionBn,
      categoryNameBn: g.category.nameBn,
      imageUrl: g.media.url,
      altTextBn: g.media.altTextBn,
    })),
    wards:
      wards.length > 0
        ? wards.map((w) => ({
            id: w.id,
            wardNumber: w.wardNumber,
            nameBn: w.nameBn,
            nameEn: w.nameEn,
            descriptionBn: w.descriptionBn,
            infoBn: w.infoBn,
            publicServicesBn: w.publicServicesBn,
            imageUrl: w.image?.url ?? null,
          }))
        : fallback.wards,
    privacyNoticeBn: privacySetting?.value || fallback.privacyNoticeBn,
    source: 'database',
  };
}

const getCachedPublicSiteData = unstable_cache(
  fetchPublicSiteDataFromDb,
  ['public-site-data'],
  {
    revalidate: 60,
    tags: ['public-site'],
  }
);

export async function getPublicSiteData(): Promise<PublicSiteData> {
  try {
    return await getCachedPublicSiteData();
  } catch {
    return getFallbackPublicSiteData();
  }
}
