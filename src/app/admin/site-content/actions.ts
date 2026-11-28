"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { builtInPages, isSiteSection, siteContentPrefix, siteContentSchemas, type SiteSection } from "@/lib/site-content";

export type SiteContentState = { error: string } | null;

export async function saveSiteContent(section: SiteSection, previousValue: string | null, _state: SiteContentState, formData: FormData): Promise<SiteContentState> {
  await requireAdmin();
  if (!isSiteSection(section)) return { error: "Choose a valid content section." };
  const submitted = formData.get("content");
  if (typeof submitted !== "string" || submitted.length > 200_000) return { error: "The content could not be read or is too large." };

  let input: unknown;
  try { input = JSON.parse(submitted); } catch { return { error: "The content could not be read." }; }
  const parsed = siteContentSchemas[section].safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const key = `${siteContentPrefix}${section}`;
  const value = JSON.stringify(parsed.data);
  const written = previousValue === null
    ? await prisma.siteSetting.createMany({ data: { key, value }, skipDuplicates: true })
    : await prisma.siteSetting.updateMany({ where: { key, value: previousValue }, data: { value } });
  if (written.count === 0) {
    return { error: "Another admin saved this section while you were editing it. Copy any changes you want to keep, then reload to review the latest version." };
  }

  if (section === "header" || section === "footer") {
    revalidatePath("/", "layout");
  } else {
    revalidatePath(builtInPages[section].path);
  }
  revalidatePath("/admin/site-content");
  redirect(`/admin/site-content?section=${section}&saved=1`);
}
