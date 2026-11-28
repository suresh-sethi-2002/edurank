import type { Metadata } from "next";
import "./design-tokens.css";
import "./globals.css";
import "./site-search.css";
import "./college-pages.css";
import "./home.css";
import "./site-content.css";
import { JsonLd } from "@/components/JsonLd";
import { buildMetadata, organizationSchema, websiteSchema } from "@/lib/seo";

export const metadata: Metadata = buildMetadata();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <JsonLd data={organizationSchema()} />
        <JsonLd data={websiteSchema()} />
        {children}
      </body>
    </html>
  );
}
