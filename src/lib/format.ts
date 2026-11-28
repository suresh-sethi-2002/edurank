export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatDate(value?: Date | string | null) {
  if (!value) return "Draft";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function averageStudentRating(reviews: readonly { overallRating: number }[]) {
  return reviews.length ? reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length : undefined;
}

export function collegeTypeLabel(type: string) {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
