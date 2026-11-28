import type { Metadata } from "next";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const defaultSeo = {
  title: "Study Odisha - Best Colleges, Rankings, Tools and Career Guides",
  description:
    "Compare top colleges in Odisha, use free academic tools, and read career guides for students on Study Odisha.",
  siteName: "Study Odisha"
};

export function absoluteUrl(path = "/") {
  return new URL(path, siteUrl).toString();
}

export function buildMetadata({
  title,
  description,
  path = "/",
  image = "/og-image.png"
}: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
} = {}): Metadata {
  const metaTitle = title ? `${title} | ${defaultSeo.siteName}` : defaultSeo.title;
  const metaDescription = description ?? defaultSeo.description;
  const url = absoluteUrl(path);

  return {
    title: metaTitle,
    description: metaDescription,
    icons: {
      icon: "/icon.png",
      apple: "/icon.png"
    },
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: metaTitle,
      description: metaDescription,
      url,
      siteName: defaultSeo.siteName,
      images: [{ url: absoluteUrl(image), width: 1200, height: 630 }]
    },
    twitter: {
      card: "summary_large_image",
      title: metaTitle,
      description: metaDescription,
      images: [absoluteUrl(image)]
    }
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: defaultSeo.siteName,
    url: siteUrl,
    logo: absoluteUrl("/icon.png"),
    sameAs: []
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: defaultSeo.siteName,
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
}
