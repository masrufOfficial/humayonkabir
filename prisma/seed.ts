import { PrismaClient } from '@prisma/client';
import {
  CAMPAIGN_DATA,
  DEVELOPMENT_PRIORITIES,
  CONTRIBUTIONS_DATA,
} from '../data/campaignData';
import {
  PERMISSION_DEFINITIONS,
  INITIAL_ROLES,
} from '../lib/permissions/constants';
import { hashPassword, validatePasswordStrength } from '../lib/auth/password';

const prisma = new PrismaClient();

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnNumber(num: number): string {
  return String(num)
    .padStart(2, '0')
    .split('')
    .map((d) => BENGALI_DIGITS[Number(d)] ?? d)
    .join('');
}

async function seedRbac() {
  const permissionMap = new Map<string, string>();
  for (const def of PERMISSION_DEFINITIONS) {
    const code = `${def.module}:${def.action}`;
    const perm = await prisma.permission.upsert({
      where: { code },
      update: { description: def.description },
      create: {
        module: def.module,
        action: def.action,
        code,
        description: def.description,
      },
    });
    permissionMap.set(code, perm.id);
  }

  for (const roleDef of INITIAL_ROLES) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: {
        displayName: roleDef.displayName,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
      },
      create: {
        name: roleDef.name,
        displayName: roleDef.displayName,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
      },
    });

    for (const permCode of roleDef.permissions) {
      const permId = permissionMap.get(permCode);
      if (!permId) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permId,
        },
      });
    }
  }
}

async function seedExistingMedia() {
  const heroMedia = await prisma.media.upsert({
    where: { url: '/images/humayonkabir.png' },
    update: {},
    create: {
      fileName: 'humayonkabir.png',
      originalName: 'humayonkabir.png',
      url: '/images/humayonkabir.png',
      storageKey: '../images/humayonkabir.png',
      storageProvider: 'LOCAL',
      mimeType: 'image/png',
      sizeBytes: 302795,
      altTextBn: 'মো: হুমায়ুন কবীর - মেয়র প্রার্থী, বনপাড়া পৌরসভা',
      altTextEn: 'Md. Humayun Kabir - Mayoral Candidate, Bonpara Pourashava',
      category: 'candidate',
    },
  });

  const posterMedia = await prisma.media.upsert({
    where: { url: '/images/poster.jpeg' },
    update: {},
    create: {
      fileName: 'poster.jpeg',
      originalName: 'poster.jpeg',
      url: '/images/poster.jpeg',
      storageKey: '../images/poster.jpeg',
      storageProvider: 'LOCAL',
      mimeType: 'image/jpeg',
      sizeBytes: 78247,
      altTextBn: 'মো: হুমায়ুন কবীর - প্রার্থীর আনুষ্ঠানিক প্রতিকৃতি',
      altTextEn: 'Md. Humayun Kabir - Official Candidate Portrait',
      category: 'candidate',
    },
  });

  return { heroMedia, posterMedia };
}

async function seedCandidateAndContact(heroMediaId: string, posterMediaId: string) {
  await prisma.candidateProfile.upsert({
    where: { slug: 'primary' },
    update: {},
    create: {
      slug: 'primary',
      nameBn: CAMPAIGN_DATA.name,
      nameEn: CAMPAIGN_DATA.nameEn,
      designationBn: CAMPAIGN_DATA.designation,
      designationEn: 'Mayoral Candidate, Bonpara Pourashava',
      locationBn: CAMPAIGN_DATA.location,
      locationEn: 'Bonpara Pourashava, Baraigram, Natore',
      themeBn: CAMPAIGN_DATA.theme,
      themeEn: 'Let Us Build Bonpara Pourashava Together',
      eyebrowBn: 'আসন্ন পৌরসভা নির্বাচন ২০২৭ • পরিবর্তনের প্রত্যয়',
      eyebrowEn: 'Upcoming Pourashava Election 2027 • Commitment to Change',
      heroHeadlineBn: CAMPAIGN_DATA.heroHeadline,
      heroHeadlineEn: 'Let Us Build Together',
      heroHeadlineAccentBn: CAMPAIGN_DATA.heroHeadlineAccent,
      heroHeadlineAccentEn: 'Bonpara Pourashava',
      heroSupportBn: CAMPAIGN_DATA.heroSupport,
      heroSupportEn:
        'Committed to citizen engagement, transparency, and accountable municipal services for a clean, planned, and citizen-friendly Bonpara.',
      heroPortraitUrl: CAMPAIGN_DATA.heroPortrait,
      formalPortraitUrl: CAMPAIGN_DATA.formalPortrait,
      heroPortraitMediaId: heroMediaId,
      formalPortraitMediaId: posterMediaId,
      bioHeadingBn: CAMPAIGN_DATA.bioHeading,
      bioHeadingEn: 'Beside the People, Toward the Future of Bonpara',
      bioSubtitleBn: 'জনপ্রতিনিধিত্ব নয়, একজন সেবক হিসেবে বনপাড়ার মানুষের পাশে থাকতে চাই',
      bioSubtitleEn: 'Serving the citizens of Bonpara with dedication and accountability',
      bioTextBn: CAMPAIGN_DATA.bioText,
      bioTextEn:
        'Dedicated to ensuring citizen rights, planned development, and good governance for every resident of Bonpara Pourashava.',
      bioParagraph2Bn: CAMPAIGN_DATA.bioParagraph2,
      bioParagraph2En:
        'Bringing modern service delivery, transparent management, and community participation together for an inclusive municipality.',
      specialMessageBn:
        'বনপাড়া একটি সম্ভাবনাময় পৌরসভা। সঠিক পরিকল্পনা, স্বচ্ছ বাজেট বণ্টন এবং আধুনিক জনসেবা প্ল্যাটফর্মের মাধ্যমে এটিকে উত্তরবঙ্গের অন্যতম মডেল পৌরসভায় রূপান্তর করা সম্ভব।',
      specialMessageEn:
        'With sound planning, transparent administration, and citizen-focused services, Bonpara can become a model municipality.',
      credoQuoteBn: 'বনপাড়ার উন্নয়ন হবে প্রতিটি নাগরিকের মতামত ও সম্মানের ভিত্তিতে।',
      credoQuoteEn: 'Development of Bonpara will be guided by citizen voices and dignity.',
      valuesJson: CAMPAIGN_DATA.values,
      visionTitleBn: CAMPAIGN_DATA.vision.title,
      visionTitleEn: 'Our Vision',
      visionTextBn: CAMPAIGN_DATA.vision.text,
      visionTextEn:
        'Building a clean, safe, planned, and citizen-friendly Bonpara Pourashava where public services are accessible and citizen opinions guide priorities.',
      visionPointsJson: [
        'পরিচ্ছন্ন ও পরিবেশবান্ধব সবুজ পৌর চত্বর',
        'দ্রুত ও নির্ভরযোগ্য ডিজিটাল নাগরিকসেবা',
        'সকল উন্নয়নমূলক কাজে নাগরিক অংশগ্রহণ',
      ],
      missionTitleBn: CAMPAIGN_DATA.mission.title,
      missionTitleEn: 'Our Mission',
      missionTextBn: CAMPAIGN_DATA.mission.text,
      missionTextEn:
        'Improving municipal service quality, prioritizing urgent civic challenges, increasing transparency, and promoting sustainable urban growth.',
      missionPointsJson: [
        'জবাবদিহিমূলক পৌর সেবা নিশ্চিতকরণ',
        'জরুরি নাগরিক সমস্যার অগ্রাধিকারভিত্তিক সমাধান',
        'স্থানীয় যুব ও প্রান্তিক নাগরিকদের ক্ষমতায়ন',
      ],
      status: 'PUBLISHED',
      publishedAt: new Date(),
    },
  });

  await prisma.contactInfo.upsert({
    where: { slug: 'primary' },
    update: {},
    create: {
      slug: 'primary',
      candidateNameBn: CAMPAIGN_DATA.contact.candidateName,
      candidateNameEn: 'Md. Humayun Kabir',
      officeTitleBn: 'কেন্দ্রীয় প্রচারণা কার্যালয়',
      officeTitleEn: 'Central Campaign Office',
      officeSubtitleBn: 'বনপাড়া পৌরসভা নির্বাচনি হেডকোয়ার্টার',
      officeSubtitleEn: 'Bonpara Pourashava Campaign Headquarters',
      officeAddressBn: CAMPAIGN_DATA.contact.officeAddress,
      officeAddressEn: 'Bonpara Bypass More, Natore-Pabna Highway, Bonpara Pourashava, Natore.',
      officeHoursBn: 'প্রতিদিন সকাল ৯:০০ টা থেকে রাত ১০:০০ টা (সার্বক্ষণিক সহায়তা হটলাইন চালু)',
      officeHoursEn: 'Daily 9:00 AM – 10:00 PM',
      officeInfoBn:
        'নির্বাচনি প্রচার সেল, পরামর্শ গ্রহণ কেন্দ্র অথবা সরাসরি প্রার্থীর প্রতিনিধির সাথে কথা বলতে যেকোনো সময় যোগাযোগ করতে পারেন।',
      officeInfoEn: 'Reach the campaign office or citizen consultation desk at any time.',
      phone: CAMPAIGN_DATA.contact.phone,
      phoneDisplay: CAMPAIGN_DATA.contact.phoneDisplay,
      emergencyHotline: CAMPAIGN_DATA.contact.phone,
      email: CAMPAIGN_DATA.contact.email,
      whatsapp: CAMPAIGN_DATA.contact.whatsapp,
      googleMapsUrl: 'https://maps.google.com/?q=Bonpara+Pourashava+Natore',
      facebookUrl: CAMPAIGN_DATA.contact.facebookUrl,
      youtubeUrl: CAMPAIGN_DATA.contact.youtubeUrl,
      isPublished: true,
    },
  });
}

async function seedPagesAndSections() {
  const homePage = await prisma.page.upsert({
    where: { slug: 'home' },
    update: {},
    create: {
      slug: 'home',
      titleBn: 'হোমপেজ — বনপাড়া পৌরসভা প্রচারণা',
      titleEn: 'Homepage — Bonpara Pourashava Campaign',
      metaTitleBn: 'হুমায়ুন কবীর | মেয়র প্রার্থী - বনপাড়া পৌরসভা',
      metaDescriptionBn:
        'চলো একসাথে গড়ি বনপাড়া পৌরসভা — একটি পরিচ্ছন্ন, পরিকল্পিত, নাগরিকবান্ধব ও উন্নয়নমুখী বনপাড়া গড়ার প্রত্যয়ে মো: হুমায়ুন কবীর।',
      status: 'PUBLISHED',
      publishedAt: new Date(),
    },
  });

  const sections = [
    {
      sectionKey: 'hero',
      badgeBn: 'আসন্ন পৌরসভা নির্বাচন ২০২৭ • পরিবর্তনের প্রত্যয়',
      badgeEn: 'Upcoming Election 2027',
      titleBn: 'চলো একসাথে গড়ি বনপাড়া পৌরসভা',
      titleEn: 'Let Us Build Bonpara Pourashava Together',
      subtitleBn: CAMPAIGN_DATA.heroSupport,
      subtitleEn: 'Citizen engagement, transparency, and responsible municipal services.',
      sortOrder: 1,
    },
    {
      sectionKey: 'about',
      badgeBn: 'প্রার্থীর পরিচিতি',
      badgeEn: 'Candidate Introduction',
      titleBn: CAMPAIGN_DATA.bioHeading,
      titleEn: 'Candidate Biography & Values',
      subtitleBn: 'সুশাসনের অঙ্গীকার ও উন্নয়ন ভাবনা',
      subtitleEn: 'Commitment to Good Governance',
      sortOrder: 2,
    },
    {
      sectionKey: 'vision',
      badgeBn: 'আমাদের লক্ষ্য ও অঙ্গীকার',
      badgeEn: 'Vision & Mission',
      titleBn: 'ভবিষ্যৎ বনপাড়া বিনির্মাণে আমাদের দর্শন',
      titleEn: 'Our Vision for Future Bonpara',
      subtitleBn:
        'একটি দায়িত্বশীল ও গণমুখী পৌর প্রশাসন নিশ্চিত করতে আমাদের সুনির্দিষ্ট দৃষ্টিভঙ্গি ও কার্যকর কর্মপরিকল্পনা।',
      subtitleEn: 'Our clear vision and action plan for an accountable municipal administration.',
      sortOrder: 3,
    },
    {
      sectionKey: 'priorities',
      badgeBn: 'উন্নয়ন ভাবনা ও রূপরেখা',
      badgeEn: 'Development Priorities',
      titleBn: 'উন্নত বনপাড়া গড়ার পরিকল্পনা',
      titleEn: 'Development Plan for Bonpara',
      subtitleBn:
        'নাগরিকদের দৈনন্দিন দুর্ভোগ লাঘব ও উন্নত জীবনমান নিশ্চিত করতে আমাদের প্রস্তাবিত ৬ দফা অগ্রাধিকার খাত।',
      subtitleEn: 'Six core development priority sectors focused on daily civic needs.',
      bodyBn:
        'উল্লিখিত পরিকল্পনাগুলো বনপাড়া পৌরসভার সার্বিক উন্নয়নের লক্ষ্যে প্রস্তুতকৃত প্রস্তাবিত অগ্রাধিকার কর্মসূচি। প্রকল্পসমূহের বাস্তবায়ন স্থানীয় জনসাধারণের চাহিদা নির্ধারণ, সম্ভাব্যতা সমীক্ষা, বাজেট বরাদ্দ এবং প্রযোজ্য সরকারি কর্তৃপক্ষের আনুষ্ঠানিক নীতি ও অনুমোদনের সাপেক্ষে সম্পন্ন করা হবে।',
      sortOrder: 4,
    },
    {
      sectionKey: 'contributions',
      badgeBn: 'সামাজিক সম্পৃক্ততা ও কার্যক্রম',
      badgeEn: 'Activities & Gallery',
      titleBn: 'মানুষের জন্য কাজ, বনপাড়ার অগ্রযাত্রা',
      titleEn: 'Community Initiatives & Activities',
      subtitleBn:
        'বনপাড়া পৌরসভার বিভিন্ন ওয়ার্ডে গৃহীত ইতিবাচক সামাজিক উদ্যোগ, সেবামূলক কার্যক্রম ও জনসম্পৃক্ততার চিত্র।',
      subtitleEn: 'Positive social initiatives and community engagement across Bonpara wards.',
      sortOrder: 5,
    },
    {
      sectionKey: 'feedback',
      badgeBn: 'নাগরিক অংশগ্রহণ',
      badgeEn: 'Civic Feedback',
      titleBn: 'আপনার মতামত, বনপাড়ার উন্নয়নের শক্তি',
      titleEn: 'Your Feedback Drives Development',
      subtitleBn:
        'আপনার এলাকার সমস্যা, প্রয়োজন ও উন্নয়ন-সংক্রান্ত প্রস্তাব আমাদের জানান। নাগরিকদের মতামত স্থানীয় অগ্রাধিকার নির্ধারণে সহায়ক হতে পারে।',
      subtitleEn: 'Share your local ward challenges and proposals with our planning team.',
      bodyBn:
        'আপনার দেওয়া তথ্য গোপনীয়তার সাথে সংরক্ষিত থাকবে এবং শুধুমাত্র স্থানীয় পরিকল্পনা প্রণয়নে সহায়ক হিসেবে বিবেচিত হবে।',
      sortOrder: 6,
    },
    {
      sectionKey: 'contact',
      badgeBn: 'যোগাযোগ ও মতবিনিময়',
      badgeEn: 'Contact & Wards',
      titleBn: 'আমাদের সাথে যোগাযোগ করুন',
      titleEn: 'Contact Campaign Office',
      subtitleBn:
        'নির্বাচনি প্রচার সেল, পরামর্শ গ্রহণ কেন্দ্র অথবা সরাসরি প্রার্থীর প্রতিনিধির সাথে কথা বলতে যেকোনো সময় যোগাযোগ করতে পারেন।',
      subtitleEn: 'Connect with our campaign office and ward consultation center.',
      sortOrder: 7,
    },
    {
      sectionKey: 'footer',
      badgeBn: 'নীতিমালা ও গোপনীয়তা',
      badgeEn: 'Footer & Privacy Policy',
      titleBn: CAMPAIGN_DATA.theme,
      titleEn: 'Campaign Footer',
      subtitleBn:
        'বনপাড়া পৌরসভাকে একটি আধুনিক, পরিকল্পিত, সুশাসিত ও নাগরিকবান্ধব নগরীতে রূপান্তর করতে আমরা সকলের দোয়া, সমর্থন ও প্রত্যক্ষ সহযোগিতা প্রত্যাশা করছি।',
      bodyBn:
        'নাগরিক মতামত ফরমে সংগৃহীত তথ্য শুধুমাত্র নির্বাচনি উন্নয়ন পরিকল্পনা ও স্থানীয় অগ্রাধিকার মূল্যায়নে ব্যবহৃত হবে। কোনো বাণিজ্যিক উদ্দেশ্যে তথ্য প্রকাশ করা হবে না।',
      sortOrder: 8,
    },
  ];

  for (const s of sections) {
    await prisma.contentSection.upsert({
      where: {
        pageId_sectionKey: {
          pageId: homePage.id,
          sectionKey: s.sectionKey,
        },
      },
      update: {},
      create: {
        pageId: homePage.id,
        sectionKey: s.sectionKey,
        titleBn: s.titleBn,
        titleEn: s.titleEn,
        subtitleBn: s.subtitleBn,
        subtitleEn: s.subtitleEn,
        badgeBn: s.badgeBn,
        badgeEn: s.badgeEn,
        bodyBn: s.bodyBn ?? null,
        sortOrder: s.sortOrder,
        isPublished: true,
        publishedAt: new Date(),
      },
    });
  }
}

async function seedPriorities() {
  const slugs = [
    'roads-and-connectivity',
    'cleanliness-and-waste',
    'water-and-drainage',
    'citizen-services',
    'youth-and-employment',
    'green-and-safe-pourashava',
  ];
  const titlesEn = [
    'Roads & Connectivity',
    'Cleanliness & Waste Management',
    'Water & Drainage',
    'Citizen Services',
    'Youth & Employment',
    'Green & Safe Pourashava',
  ];

  for (let i = 0; i < DEVELOPMENT_PRIORITIES.length; i++) {
    const p = DEVELOPMENT_PRIORITIES[i];
    await prisma.developmentPriority.upsert({
      where: { slug: slugs[i] },
      update: {},
      create: {
        slug: slugs[i],
        titleBn: p.title,
        titleEn: titlesEn[i],
        descriptionBn: p.description,
        icon: p.icon,
        detailsBn: p.details,
        sortOrder: i + 1,
        isPublished: true,
        publishedAt: new Date(),
      },
    });
  }
}

async function seedActivitiesAndGallery(heroMediaId: string, posterMediaId: string) {
  const existingActivities = await prisma.activity.count();
  if (existingActivities === 0) {
    for (let i = 0; i < CONTRIBUTIONS_DATA.length; i++) {
      const c = CONTRIBUTIONS_DATA[i];
      await prisma.activity.create({
        data: {
          titleBn: c.title,
          dateLabelBn: c.date,
          locationBn: c.location,
          categoryBn: c.category,
          descriptionBn: c.description,
          detailsBn: c.details,
          statusTextBn: c.statusText,
          isVerified: c.isVerified,
          isPublished: true,
          sortOrder: i + 1,
          publishedAt: new Date(),
        },
      });
    }
  }

  const defaultCategories = [
    {
      slug: 'campaign-portraits',
      nameBn: 'প্রচারণা ও প্রতিকৃতি',
      nameEn: 'Campaign Portraits',
      descriptionBn: 'প্রার্থীর আনুষ্ঠানিক প্রতিকৃতি ও প্রচারণার স্থিরচিত্র।',
      descriptionEn: 'Official candidate portraits and campaign visuals.',
      sortOrder: 1,
    },
    {
      slug: 'community-outreach',
      nameBn: 'জনসংযোগ ও সামাজিক উদ্যোগ',
      nameEn: 'Community Outreach',
      descriptionBn: 'ওয়ার্ডভিত্তিক মতবিনিময় ও সামাজিক কার্যক্রমের আলোকচিত্র।',
      descriptionEn: 'Ward consultations and community initiatives.',
      sortOrder: 2,
    },
    {
      slug: 'civic-development',
      nameBn: 'পরিবেশ ও নাগরিক উন্নয়ন',
      nameEn: 'Civic & Environment',
      descriptionBn: 'পরিচ্ছন্নতা, বৃক্ষরোপণ ও নাগরিক অবকাঠামো বিষয়ক চিত্র।',
      descriptionEn: 'Cleanliness, tree planting, and civic infrastructure activities.',
      sortOrder: 3,
    },
  ];

  const catMap = new Map<string, string>();
  for (const cat of defaultCategories) {
    const record = await prisma.galleryCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    catMap.set(cat.slug, record.id);
  }

  const galleryCount = await prisma.galleryItem.count();
  const portraitsCatId = catMap.get('campaign-portraits');
  if (galleryCount === 0 && portraitsCatId) {
    await prisma.galleryItem.createMany({
      data: [
        {
          categoryId: portraitsCatId,
          mediaId: posterMediaId,
          titleBn: 'মো: হুমায়ুন কবীর — আনুষ্ঠানিক প্রচারণা প্রতিকৃতি',
          titleEn: 'Md. Humayun Kabir — Official Campaign Portrait',
          descriptionBn: 'বনপাড়া পৌরসভা মেয়র পদপ্রার্থী মো: হুমায়ুন কবীর-এর আনুষ্ঠানিক প্রতিকৃতি।',
          descriptionEn: 'Official campaign portrait of Bonpara Pourashava mayoral candidate Md. Humayun Kabir.',
          sortOrder: 1,
          isPublished: true,
          publishedAt: new Date(),
        },
        {
          categoryId: portraitsCatId,
          mediaId: heroMediaId,
          titleBn: 'চলো একসাথে গড়ি বনপাড়া পৌরসভা',
          titleEn: 'Let Us Build Bonpara Pourashava Together',
          descriptionBn: 'প্রচারণা মূল ব্যানার প্রতিকৃতি।',
          descriptionEn: 'Primary campaign banner portrait.',
          sortOrder: 2,
          isPublished: true,
          publishedAt: new Date(),
        },
      ],
    });
  }
}

async function seedWards() {
  for (let w = 1; w <= 9; w++) {
    const bnNum = toBnNumber(w);
    const enNum = String(w).padStart(2, '0');
    await prisma.ward.upsert({
      where: { wardNumber: w },
      update: {},
      create: {
        wardNumber: w,
        nameBn: `ওয়ার্ড নং ${bnNum}`,
        nameEn: `Ward ${enNum}`,
        descriptionBn: `বনপাড়া পৌরসভার ${bnNum} নং ওয়ার্ডের নাগরিক মতামত, স্থানীয় উন্নয়ন অগ্রাধিকার ও পৌরসেবা তথ্য।`,
        descriptionEn: `Citizen feedback, local priorities, and municipal service information for Ward ${enNum} of Bonpara Pourashava.`,
        infoBn: 'স্থানীয় রাস্তা, ড্রেনেজ, সড়কবাতি এবং পরিচ্ছন্নতা সংক্রান্ত পরামর্শ আমাদের নাগরিক মতামত পোর্টালে জানান।',
        infoEn: 'Share road, drainage, streetlight, and sanitation suggestions via the Civic Feedback Portal.',
        publicServicesBn: 'নাগরিক মতামত ও পরামর্শ গ্রহণ কেন্দ্র চালু রয়েছে।',
        publicServicesEn: 'Citizen feedback and consultation desk active.',
        isPublished: true,
        publishedAt: new Date(),
      },
    });
  }
}

async function seedSystemSettings() {
  const defaults = [
    {
      key: 'site_name_bn',
      value: 'হুমায়ুন কবীর — বনপাড়া পৌরসভা প্রচারণা',
      group: 'general',
      description: 'Public website title in Bengali',
    },
    {
      key: 'site_name_en',
      value: 'Humayun Kabir — Bonpara Pourashava Campaign',
      group: 'general',
      description: 'Campaign portal name in English',
    },
    {
      key: 'feedback_retention_days',
      value: '180',
      group: 'privacy',
      description: 'Default retention period in days for civic feedback submissions',
    },
    {
      key: 'feedback_privacy_notice_bn',
      value:
        'আপনার দেওয়া তথ্য গোপনীয়তার সাথে সংরক্ষিত থাকবে এবং শুধুমাত্র স্থানীয় পরিকল্পনা প্রণয়নে সহায়ক হিসেবে বিবেচিত হবে।',
      group: 'privacy',
      description: 'Privacy notice displayed on the public feedback form',
    },
    {
      key: 'public_feedback_enabled',
      value: 'true',
      group: 'features',
      description: 'Allow citizens to submit feedback via the public portal',
    },
  ];

  for (const s of defaults) {
    await prisma.systemSetting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
  }
}

async function seedInitialAdminFromEnv() {
  const email = (process.env.INITIAL_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD || '';
  const name = (process.env.INITIAL_ADMIN_NAME || 'Campaign Super Admin').trim();

  if (!email || !password) return;

  const strengthErr = validatePasswordStrength(password);
  if (strengthErr) {
    console.warn(`[Seed] Skipping INITIAL_ADMIN creation: ${strengthErr}`);
    return;
  }

  const superAdminRole = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  if (!superAdminRole) return;

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { email },
    update: { name, passwordHash, isActive: true },
    create: { email, name, passwordHash, isActive: true },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: superAdminRole.id } },
    update: {},
    create: { userId: user.id, roleId: superAdminRole.id },
  });

  console.log(`Initial SUPER_ADMIN provisioned: ${user.email}`);
}

async function main() {
  console.log('Seeding Bonpara Pourashava Campaign database...');
  await seedRbac();
  const { heroMedia, posterMedia } = await seedExistingMedia();
  await seedCandidateAndContact(heroMedia.id, posterMedia.id);
  await seedPagesAndSections();
  await seedPriorities();
  await seedActivitiesAndGallery(heroMedia.id, posterMedia.id);
  await seedWards();
  await seedSystemSettings();
  await seedInitialAdminFromEnv();
  console.log('Database seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
