import { cache } from "react";
import { prisma } from "@/lib/db";
import { siteContentDefaults, siteContentPrefix, siteContentSchemas, type SiteContent, type SiteSection } from "@/lib/site-content";

export const readSiteContent = cache(async <Key extends SiteSection>(section: Key): Promise<{
  content: SiteContent[Key]; storedValue: string | null;
}> => {
  const record = await prisma.siteSetting.findUnique({ where: { key: `${siteContentPrefix}${section}` }, select: { value: true } });
  if (record) {
    let data: unknown;
    try { data = JSON.parse(record.value); } catch { data = null; }
    const parsed = siteContentSchemas[section].safeParse(data);
    if (parsed.success) return { content: parsed.data as SiteContent[Key], storedValue: record.value };
  }
  return { content: siteContentDefaults[section], storedValue: record?.value ?? null };
});
