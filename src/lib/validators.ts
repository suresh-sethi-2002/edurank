import { z } from "zod";
import { slugify } from "./format";
import { normalizeText, sanitizeRichHtml } from "./sanitize";
import { collegeFaqSchema, collegeInformationSchema } from "./college-information";

const collegeTypes = ["GOVERNMENT", "PRIVATE", "DEEMED"] as const;
const publishStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const collegeSchema = z.object({
  name: z.string().min(2).transform(normalizeText),
  slug: z.string().optional(),
  shortName: z.string().min(1).transform(normalizeText),
  type: z.string().transform(normalizeText),
  
  city: z.string().min(2).transform(normalizeText),
  state: z.string().optional().default("Odisha"),
  address: z.string().optional(),
  pinCode: z.string().optional(),
  
  description: z.string().min(10).transform((value) => value.trim()),
  website: z.string().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  admissionLink: z.string().url().optional().or(z.literal("")),
  brochureUrl: z.string().optional(),
  
  logoEmoji: z.string().optional(),
  logoUrl: z.string().optional(),
  bannerUrl: z.string().optional(),
  
  establishedYear: z.coerce.number().int().optional(),
  studentCount: z.coerce.number().int().min(0).nullable().optional(),
  
  approvedBy: z.string().optional(),
  affiliatedTo: z.string().optional(),
  naacGrade: z.string().optional(),
  autonomous: z.coerce.boolean().optional(),
  
  rankingScore: z.coerce.number().optional(),
  rank: z.coerce.number().int().optional(),
  overallRating: z.coerce.number().optional(),
  placementRating: z.coerce.number().optional(),
  facilityRating: z.coerce.number().optional(),
  rankingYear: z.coerce.number().int().optional(),
  
  annualFees: z.coerce.number().int().min(0).optional(),
  placementRate: z.number().min(0).max(100).optional(),
  publicInformation: collegeInformationSchema.optional(),
  faqs: z.array(collegeFaqSchema).max(100).optional(),

  isFeatured: z.coerce.boolean().optional(),
  isPublished: z.coerce.boolean().optional(),
  showInRanking: z.coerce.boolean().optional()
});
export const articleSchema = z.object({
  title: z.string().min(3).transform(normalizeText),
  slug: z.string().optional(),
  excerpt: z.string().min(10).transform(normalizeText),
  content: z.string().min(20).transform(sanitizeRichHtml),
  category: z.string().min(2).transform(normalizeText),
  authorName: z.string().min(2).transform(normalizeText),
  status: z.enum(publishStatuses),
  coverIcon: z.string().optional(),
  coverImage: z.string().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
  language: z.string().optional(),
  isActive: z.coerce.boolean().optional()
});

export const toolSchema = z.object({
  key: z.string().min(2),
  name: z.string().min(3),
  slug: z.string().optional(),
  description: z.string().min(10),
  content: z.string().min(20).optional().or(z.literal("")),
  category: z.string().min(2),
  icon: z.string().min(1),
  thumbnail: z.string().optional().nullable(),
  tags: z.string().optional().nullable(),
  accentColor: z.string().min(4),
  isActive: z.coerce.boolean().optional(),
  isFeatured: z.coerce.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
  status: z.enum(publishStatuses),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional()
});

export function withSlug<T extends { name?: string; title?: string; slug?: string }>(input: T) {
  const source = input.slug || input.name || input.title || "";
  return { ...input, slug: slugify(source) };
}
