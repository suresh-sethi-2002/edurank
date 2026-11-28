"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/db";
import { examLevels, examModes } from "@/lib/exams";

const logoPath = z.string().trim().max(2048).refine((value) => {
  if (value === "" || /^\/uploads\/\w[\w.-]*$/.test(value)) return true;
  return /^https?:\/\//i.test(value) && z.string().url().safeParse(value).success;
}, "Use a valid HTTP(S) URL or uploaded image path for the logo.");

const examFormSchema = z.object({
  name: z.string().trim().min(2, "Enter the exam name.").max(120),
  mode: z.enum(examModes, { message: "Choose an exam mode." }),
  level: z.enum(examLevels, { message: "Choose an exam level." }),
  examDate: z.string().date("Enter a valid exam date.").or(z.literal("")),
  logoUrl: logoPath,
  participatingColleges: z.string().regex(/^\d{0,7}$/, "Enter a whole number for participating colleges."),
  sortOrder: z.string().regex(/^\d{0,4}$/, "Enter a display order from 0 to 9999."),
  applicationArticleId: z.string().max(100),
  infoArticleId: z.string().max(100),
  isPublished: z.boolean()
});

export type ExamFormValues = Omit<z.input<typeof examFormSchema>, "mode" | "level"> & { mode: string; level: string };
export type ExamFormState = { error: string; values: ExamFormValues } | null;

function revalidateExamPages() {
  revalidatePath("/");
  revalidatePath("/exams");
  revalidatePath("/admin/exams");
}

export async function deleteExam(id: string) {
  await requireAdmin();
  const { count } = await prisma.exam.deleteMany({ where: { id } });
  revalidateExamPages();
  redirect(`/admin/exams?deleted=${count ? "1" : "0"}`);
}

export async function saveExam(id: string | null, _state: ExamFormState, form: FormData): Promise<ExamFormState> {
  await requireAdmin();
  const read = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value : "";
  };
  const values: ExamFormValues = {
    name: read("name"), mode: read("mode"), level: read("level"), examDate: read("examDate"), logoUrl: read("logoUrl"),
    participatingColleges: read("participatingColleges"), sortOrder: read("sortOrder"),
    applicationArticleId: read("applicationArticleId"), infoArticleId: read("infoArticleId"), isPublished: form.has("isPublished")
  };
  const parsed = examFormSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const fields = parsed.data;
  if (fields.isPublished && (!fields.applicationArticleId || !fields.infoArticleId)) {
    return { error: "Choose both articles before publishing the exam.", values };
  }

  const articleIds = [...new Set([fields.applicationArticleId, fields.infoArticleId].filter(Boolean))];
  const available = await prisma.article.count({ where: {
    id: { in: articleIds }, ...(fields.isPublished ? { status: "PUBLISHED", isActive: true } : {})
  } });
  if (available !== articleIds.length) {
    return { error: fields.isPublished ? "Choose published articles for both links." : "One of the selected articles is unavailable.", values };
  }

  const data = {
    name: fields.name, mode: fields.mode, level: fields.level, isPublished: fields.isPublished,
    examDate: fields.examDate ? new Date(`${fields.examDate}T00:00:00Z`) : null, logoUrl: fields.logoUrl || null,
    participatingColleges: fields.participatingColleges ? Number(fields.participatingColleges) : null,
    sortOrder: Number(fields.sortOrder), applicationArticleId: fields.applicationArticleId || null,
    infoArticleId: fields.infoArticleId || null
  };

  try {
    if (id) {
      const result = await prisma.exam.updateMany({ where: { id }, data });
      if (!result.count) return { error: "This exam is unavailable.", values };
    } else {
      await prisma.exam.create({ data });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "One of the selected articles is no longer available.", values };
    }
    throw error;
  }
  revalidateExamPages();
  redirect("/admin/exams?saved=1");
}
