import { z } from 'zod';
import { isValidHttpUrl, isValidPhone } from '@/lib/utils/sanitize';

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine((v) => !v || isValidHttpUrl(v), {
    message: 'Must be a valid http:// or https:// URL',
  });

const optionalPhone = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine((v) => !v || isValidPhone(v), {
    message: 'Must be a valid phone number',
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required'),
  password: z.string().min(1, 'Password is required'),
});

export const candidateProfileSchema = z.object({
  nameBn: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  designationBn: z.string().trim().min(2).max(200),
  designationEn: z.string().trim().max(200).optional().nullable(),
  locationBn: z.string().trim().min(2).max(200),
  locationEn: z.string().trim().max(200).optional().nullable(),
  themeBn: z.string().trim().min(2).max(250),
  themeEn: z.string().trim().max(250).optional().nullable(),
  eyebrowBn: z.string().trim().min(2).max(200),
  eyebrowEn: z.string().trim().max(200).optional().nullable(),
  heroHeadlineBn: z.string().trim().min(2).max(200),
  heroHeadlineEn: z.string().trim().max(200).optional().nullable(),
  heroHeadlineAccentBn: z.string().trim().min(2).max(200),
  heroHeadlineAccentEn: z.string().trim().max(200).optional().nullable(),
  heroSupportBn: z.string().trim().min(5).max(1000),
  heroSupportEn: z.string().trim().max(1000).optional().nullable(),
  heroPortraitUrl: z.string().trim().min(1).max(500),
  formalPortraitUrl: z.string().trim().min(1).max(500),
  heroPortraitMediaId: z.string().trim().optional().nullable(),
  formalPortraitMediaId: z.string().trim().optional().nullable(),
  bioHeadingBn: z.string().trim().min(2).max(250),
  bioHeadingEn: z.string().trim().max(250).optional().nullable(),
  bioSubtitleBn: z.string().trim().max(300).optional().nullable(),
  bioSubtitleEn: z.string().trim().max(300).optional().nullable(),
  bioTextBn: z.string().trim().min(10).max(3000),
  bioTextEn: z.string().trim().max(3000).optional().nullable(),
  bioParagraph2Bn: z.string().trim().min(10).max(3000),
  bioParagraph2En: z.string().trim().max(3000).optional().nullable(),
  specialMessageBn: z.string().trim().max(2000).optional().nullable(),
  specialMessageEn: z.string().trim().max(2000).optional().nullable(),
  credoQuoteBn: z.string().trim().max(500).optional().nullable(),
  credoQuoteEn: z.string().trim().max(500).optional().nullable(),
  valuesJson: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().min(1).max(500),
        icon: z.string().trim().min(1).max(50),
      })
    )
    .min(1)
    .max(6),
  visionTitleBn: z.string().trim().min(2).max(200),
  visionTitleEn: z.string().trim().max(200).optional().nullable(),
  visionTextBn: z.string().trim().min(10).max(2000),
  visionTextEn: z.string().trim().max(2000).optional().nullable(),
  visionPointsJson: z.array(z.string().trim().min(1).max(300)).optional().nullable(),
  missionTitleBn: z.string().trim().min(2).max(200),
  missionTitleEn: z.string().trim().max(200).optional().nullable(),
  missionTextBn: z.string().trim().min(10).max(2000),
  missionTextEn: z.string().trim().max(2000).optional().nullable(),
  missionPointsJson: z.array(z.string().trim().min(1).max(300)).optional().nullable(),
  mode: z.enum(['draft', 'publish']).default('publish'),
});

export const prioritySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens'),
  titleBn: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().max(200).optional().nullable(),
  descriptionBn: z.string().trim().min(5).max(1500),
  descriptionEn: z.string().trim().max(1500).optional().nullable(),
  icon: z.string().trim().min(1).max(60).default('CheckCircle2'),
  detailsBn: z.array(z.string().trim().min(1).max(400)).min(1).max(10),
  detailsEn: z.array(z.string().trim().min(1).max(400)).optional().nullable(),
  imageId: z.string().trim().optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  isPublished: z.boolean().optional(),
});

export const activitySchema = z.object({
  titleBn: z.string().trim().min(2).max(250),
  titleEn: z.string().trim().max(250).optional().nullable(),
  dateLabelBn: z.string().trim().min(1).max(100),
  dateLabelEn: z.string().trim().max(100).optional().nullable(),
  locationBn: z.string().trim().min(2).max(200),
  locationEn: z.string().trim().max(200).optional().nullable(),
  categoryBn: z.string().trim().min(2).max(120),
  categoryEn: z.string().trim().max(120).optional().nullable(),
  descriptionBn: z.string().trim().min(5).max(1500),
  descriptionEn: z.string().trim().max(1500).optional().nullable(),
  detailsBn: z.string().trim().min(5).max(3000),
  detailsEn: z.string().trim().max(3000).optional().nullable(),
  statusTextBn: z.string().trim().min(2).max(150),
  statusTextEn: z.string().trim().max(150).optional().nullable(),
  imageId: z.string().trim().optional().nullable(),
  isVerified: z.boolean().default(true),
  isPublished: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export const galleryCategorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  nameBn: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionBn: z.string().trim().max(500).optional().nullable(),
  descriptionEn: z.string().trim().max(500).optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const galleryItemSchema = z.object({
  categoryId: z.string().trim().min(1),
  mediaId: z.string().trim().min(1),
  titleBn: z.string().trim().min(2).max(200),
  titleEn: z.string().trim().max(200).optional().nullable(),
  descriptionBn: z.string().trim().max(1000).optional().nullable(),
  descriptionEn: z.string().trim().max(1000).optional().nullable(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isPublished: z.boolean().default(true),
});

export const publicFeedbackSchema = z.object({
  citizenName: z.string().trim().min(2, 'অনুগ্রহ করে আপনার নাম লিখুন').max(120),
  wardNumber: z.number().int().min(1).max(9).optional().nullable(),
  areaText: z.string().trim().min(2, 'অনুগ্রহ করে আপনার এলাকার নাম বা ওয়ার্ড লিখুন').max(200),
  contactInfo: z.string().trim().max(150).optional().nullable(),
  topic: z.string().trim().min(2).max(150),
  message: z.string().trim().min(10, 'মতামতটি অন্তত ১০ অক্ষরের হতে হবে').max(3000),
  consentGiven: z.boolean().refine((v) => v === true, {
    message: 'গোপনীয়তা নীতিমালায় সম্মতি প্রয়োজন',
  }),
});

export const feedbackUpdateSchema = z.object({
  status: z.enum(['NEW', 'UNDER_REVIEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED']).optional(),
  category: z.string().trim().max(120).optional().nullable(),
  wardId: z.string().trim().optional().nullable(),
});

export const feedbackNoteSchema = z.object({
  note: z.string().trim().min(2, 'Note cannot be empty').max(2000),
});

export const wardUpdateSchema = z.object({
  nameBn: z.string().trim().min(2).max(120),
  nameEn: z.string().trim().min(2).max(120),
  descriptionBn: z.string().trim().max(2000).optional().nullable(),
  descriptionEn: z.string().trim().max(2000).optional().nullable(),
  infoBn: z.string().trim().max(2000).optional().nullable(),
  infoEn: z.string().trim().max(2000).optional().nullable(),
  publicServicesBn: z.string().trim().max(2000).optional().nullable(),
  publicServicesEn: z.string().trim().max(2000).optional().nullable(),
  imageId: z.string().trim().optional().nullable(),
  isPublished: z.boolean().default(true),
});

export const contactInfoSchema = z.object({
  candidateNameBn: z.string().trim().min(2).max(150),
  candidateNameEn: z.string().trim().max(150).optional().nullable(),
  officeTitleBn: z.string().trim().min(2).max(200),
  officeTitleEn: z.string().trim().max(200).optional().nullable(),
  officeSubtitleBn: z.string().trim().max(250).optional().nullable(),
  officeSubtitleEn: z.string().trim().max(250).optional().nullable(),
  officeAddressBn: z.string().trim().min(5).max(500),
  officeAddressEn: z.string().trim().max(500).optional().nullable(),
  officeHoursBn: z.string().trim().max(300).optional().nullable(),
  officeHoursEn: z.string().trim().max(300).optional().nullable(),
  officeInfoBn: z.string().trim().max(1000).optional().nullable(),
  officeInfoEn: z.string().trim().max(1000).optional().nullable(),
  phone: z.string().trim().refine(isValidPhone, 'Invalid phone number'),
  phoneDisplay: z.string().trim().min(5).max(40),
  emergencyHotline: optionalPhone,
  email: z.string().trim().email('Invalid email address'),
  whatsapp: optionalPhone,
  googleMapsUrl: optionalHttpUrl,
  facebookUrl: optionalHttpUrl,
  youtubeUrl: optionalHttpUrl,
  twitterUrl: optionalHttpUrl,
  instagramUrl: optionalHttpUrl,
  isPublished: z.boolean().default(true),
});

export const contentSectionUpdateSchema = z.object({
  titleBn: z.string().trim().min(1).max(300),
  titleEn: z.string().trim().max(300).optional().nullable(),
  subtitleBn: z.string().trim().max(1000).optional().nullable(),
  subtitleEn: z.string().trim().max(1000).optional().nullable(),
  badgeBn: z.string().trim().max(200).optional().nullable(),
  badgeEn: z.string().trim().max(200).optional().nullable(),
  bodyBn: z.string().trim().max(4000).optional().nullable(),
  bodyEn: z.string().trim().max(4000).optional().nullable(),
  isPublished: z.boolean().default(true),
  mode: z.enum(['draft', 'publish']).default('publish'),
});

export const userCreateSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(2).max(120),
  password: z.string().min(10).max(128),
  roleIds: z.array(z.string().trim().min(1)).min(1, 'At least one role is required'),
  isActive: z.boolean().default(true),
});

export const userUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  password: z.string().min(10).max(128).optional(),
  roleIds: z.array(z.string().trim().min(1)).min(1).optional(),
  isActive: z.boolean().optional(),
});

export const roleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(/^[A-Z0-9_]+$/, 'Role name must be uppercase letters, numbers, and underscores'),
  displayName: z.string().trim().min(2).max(100),
  description: z.string().trim().max(400).optional().nullable(),
  permissionIds: z.array(z.string().trim().min(1)),
});

export const systemSettingsUpdateSchema = z.object({
  settings: z.array(
    z.object({
      key: z.string().trim().min(1).max(100),
      value: z.string().trim().max(2000),
    })
  ),
});
