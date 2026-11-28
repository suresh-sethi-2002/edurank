export const examModes = ["Online", "Offline", "Hybrid"] as const;
export const examLevels = ["National", "State", "University", "Institution", "International"] as const;

const articleSelect = { slug: true, status: true, isActive: true };
export const examCardArticles = {
  applicationArticle: { select: articleSelect },
  infoArticle: { select: articleSelect }
};

const examDateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" });

export function formatExamDate(value: Date | null) {
  return value ? examDateFormat.format(value) : "To be announced";
}
