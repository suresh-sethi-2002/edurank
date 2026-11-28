import { z } from "zod";

function isSiteHref(value: string) {
  if (/[\s\\\u0000-\u001f\u007f]/.test(value)) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  if (value.startsWith("#")) return value.length > 1;
  if (/^(mailto|tel):.+$/i.test(value)) return true;

  const url = URL.canParse(value) ? new URL(value) : null;
  return /^https?:\/\//i.test(value) && Boolean(url?.hostname && !url.username && !url.password);
}

const href = z.string().trim().min(1).max(2048).refine(isSiteHref, "Use a site path, HTTPS URL, email or telephone link.");
const logoUrl = z.string().trim().max(2048).refine((value) =>
  !value || (/^(?:\/|https?:\/\/)/i.test(value) && isSiteHref(value)), "Use a site path or HTTP(S) URL for the logo.");
const label = z.string().trim().min(1).max(120);
const brand = z.object({ name: label, href, logoUrl });
const link = z.object({ label, href });
export const maxSiteLinks = 16;
export const maxFooterGroups = 6;
export const maxPageSections = 20;
const links = z.array(link).max(maxSiteLinks);
const body = z.string().trim().max(5000);

const headerSchema = z.object({ brand, links });
const footerSchema = z.object({
  brand,
  description: z.string().trim().max(500),
  groups: z.array(z.object({ heading: label, links })).max(maxFooterGroups),
  copyright: z.string().trim().max(300),
  bottomText: z.string().trim().max(300),
  creditText: z.string().trim().max(120),
  creditHref: z.union([href, z.literal("")])
});

const pageSchema = z.object({
  title: label,
  sections: z.array(z.object({ heading: z.string().trim().max(120), body })).max(maxPageSections),
  links
});
const termsSchema = pageSchema.extend({ advertisingTerms: body });

export const builtInPages = {
  about: { label: "About", path: "/about", metaTitle: "About EduRank Odisha" },
  contact: { label: "Contact", path: "/contact", metaTitle: "Contact us | EduRank Odisha" },
  terms: { label: "Terms and conditions", path: "/terms", metaTitle: "Terms and conditions | EduRank Odisha" },
  privacy: { label: "Privacy policy", path: "/privacy", metaTitle: "Privacy policy | EduRank Odisha" },
  advertise: { label: "Advertising policy", path: "/advertise", metaTitle: "Advertise | EduRank Odisha" }
} as const;

export const siteContentSchemas = {
  header: headerSchema, footer: footerSchema, about: pageSchema, contact: pageSchema,
  terms: termsSchema, privacy: pageSchema, advertise: pageSchema
};

export type BuiltInPage = keyof typeof builtInPages;
export type SiteSection = keyof typeof siteContentSchemas;
export type SiteContent = { [Key in SiteSection]: z.infer<(typeof siteContentSchemas)[Key]> };
export type SiteLink = z.infer<typeof link>;
export const siteContentPrefix = "website.";

export function isSiteSection(value: unknown): value is SiteSection {
  return typeof value === "string" && Object.hasOwn(siteContentSchemas, value);
}

const defaultBrand = { name: "EduRank Odisha", href: "/", logoUrl: "/logo2.png" };

export const siteContentDefaults: SiteContent = {
  header: {
    brand: defaultBrand,
    links: [
      { href: "/rankings", label: "Rankings" }, { href: "/compare", label: "Compare" },
      { href: "/tools", label: "Tools" }, { href: "/articles", label: "Articles" },
      { href: "/#about", label: "About" }, { href: "/#contact", label: "Contact" }
    ]
  },
  footer: {
    brand: defaultBrand,
    description: "Smart tools, trusted rankings, and career guidance for Odisha students.",
    groups: [
      { heading: "Rankings", links: [
        { label: "Top Colleges", href: "/rankings" }, { label: "Compare Colleges", href: "/compare" },
        { label: "Government Colleges", href: "/rankings?type=GOVERNMENT" }, { label: "Private Colleges", href: "/rankings?type=PRIVATE" }
      ] },
      { heading: "Tools", links: [
        { label: "CGPA Calculator", href: "/tools" }, { label: "SGPA Calculator", href: "/tools" }, { label: "Resume Builder", href: "/tools" }
      ] },
      { heading: "Company", links: [
        { label: "About", href: "/about" }, { label: "Contact us", href: "/contact" }, { label: "Terms and conditions", href: "/terms" },
        { label: "Privacy policy", href: "/privacy" }, { label: "Advertise", href: "/advertise" },
        { label: "Articles", href: "/articles" }, { label: "Sitemap", href: "/sitemap" }
      ] }
    ],
    copyright: "Copyright 2026 EduRank Odisha. All rights reserved.",
    bottomText: "Built for students across Odisha.",
    creditText: "Suresh Sethi",
    creditHref: "https://www.linkedin.com/in/suresh-sethi-a71b411b1/"
  },
  about: {
    title: "About EduRank Odisha",
    sections: [{ heading: "", body: "EduRank Odisha helps students find colleges and courses across Odisha, compare institutions, and explore admissions and career options.\n\nCollege profiles collect course, fee, placement, and campus details in one place. The comparison tool puts those details side by side." }],
    links: []
  },
  contact: {
    title: "Contact us",
    sections: [{ heading: "", body: "For help choosing a course or college, leave your number and a preferred time for us to call." }],
    links: []
  },
  terms: {
    title: "Terms and conditions",
    sections: [{ heading: "", body: "EduRank Odisha’s terms and conditions will be published here." }],
    links: [],
    advertisingTerms: "Advertising terms will be published here when advertising opens."
  },
  privacy: {
    title: "Privacy policy",
    sections: [{ heading: "", body: "The full privacy policy will be published here. Counselling requests include the contact and course details you submit, which the EduRank Odisha team can view to respond to your request." }],
    links: []
  },
  advertise: {
    title: "Advertise with EduRank Odisha",
    sections: [{ heading: "", body: "Details about advertising on EduRank Odisha will be published here when advertising opens." }],
    links: [{ label: "Advertising terms", href: "/terms#advertising" }]
  }
};
