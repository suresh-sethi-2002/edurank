import { z } from "zod";

export type InformationField = {
  key: string;
  label: string;
  kind?: "number" | "money" | "date" | "long" | "url";
  required?: boolean;
  minimum?: number;
};

type Section = {
  title: string;
  itemLabel: string;
  empty: string;
  fields: readonly InformationField[];
};

export const informationSections = {
  admissions: {
    title: "Admission routes",
    itemLabel: "admission route",
    empty: "Admission routes have not been published yet.",
    fields: [
      { key: "program", label: "Program", required: true },
      { key: "exam", label: "Accepted exam" },
      { key: "counselling", label: "Counselling or application route" },
      { key: "eligibility", label: "Eligibility", kind: "long" },
      { key: "applyUrl", label: "Official application URL", kind: "url" }
    ]
  },
  dates: {
    title: "Admission dates",
    itemLabel: "admission date",
    empty: "Admission dates have not been published yet.",
    fields: [
      { key: "event", label: "Event", required: true },
      { key: "program", label: "Program or counselling route" },
      { key: "startOn", label: "Starts", kind: "date" },
      { key: "endOn", label: "Deadline", kind: "date" },
      { key: "status", label: "Status" }
    ]
  },
  cutoffs: {
    title: "Opening and closing ranks",
    itemLabel: "cutoff",
    empty: "Historical cutoff records have not been published yet.",
    fields: [
      { key: "program", label: "Program or branch", required: true },
      { key: "exam", label: "Exam or counselling route", required: true },
      { key: "year", label: "Year", kind: "number", required: true, minimum: 1900 },
      { key: "round", label: "Round", required: true },
      { key: "category", label: "Seat category", required: true },
      { key: "quota", label: "Quota" },
      { key: "seatPool", label: "Seat pool" },
      { key: "openingRank", label: "Opening rank" },
      { key: "closingRank", label: "Closing rank", required: true }
    ]
  },
  fees: {
    title: "Fee breakdown",
    itemLabel: "fee item",
    empty: "A detailed fee breakdown has not been published yet.",
    fields: [
      { key: "program", label: "Program", required: true },
      { key: "item", label: "Fee item", required: true },
      { key: "amount", label: "Amount (INR)", kind: "money", required: true },
      { key: "period", label: "Billing period", required: true },
      { key: "year", label: "Academic year or cohort" },
      { key: "category", label: "Applies to" }
    ]
  },
  placements: {
    title: "Placement outcomes by program",
    itemLabel: "placement outcome",
    empty: "Program-level placement outcomes have not been published yet.",
    fields: [
      { key: "program", label: "Program or reporting scope", required: true },
      { key: "year", label: "Placement year", kind: "number", required: true, minimum: 1900 },
      { key: "metric", label: "Metric", required: true },
      { key: "value", label: "Reported value", required: true }
    ]
  },
  scholarships: {
    title: "Scholarships and fee waivers",
    itemLabel: "scholarship",
    empty: "Scholarships and fee waivers have not been published yet.",
    fields: [
      { key: "name", label: "Scholarship name", required: true },
      { key: "eligibility", label: "Eligibility", kind: "long" },
      { key: "benefit", label: "Benefit", kind: "long" },
      { key: "applyUrl", label: "Official application URL", kind: "url" }
    ]
  },
  rankings: {
    title: "External rankings",
    itemLabel: "ranking",
    empty: "External rankings have not been published yet.",
    fields: [
      { key: "agency", label: "Ranking agency", required: true },
      { key: "category", label: "Ranking category", required: true },
      { key: "year", label: "Year", kind: "number", required: true, minimum: 1900 },
      { key: "rank", label: "Rank or band", required: true }
    ]
  },
  campus: {
    title: "Campus and hostel details",
    itemLabel: "campus detail",
    empty: "Campus and hostel details have not been published yet.",
    fields: [
      { key: "name", label: "Facility or service", required: true },
      { key: "description", label: "Details", kind: "long", required: true }
    ]
  }
} as const satisfies Record<string, Section>;

export type InformationSection = keyof typeof informationSections;
export type InformationRow = Record<string, string | number | undefined>;

export const informationKeys = Object.keys(informationSections) as InformationSection[];
export const sourceFields: readonly InformationField[] = [
  { key: "sourceUrl", label: "Source document URL", kind: "url" },
  { key: "verifiedOn", label: "Last checked", kind: "date" }
];

export function informationFields(section: InformationSection): readonly InformationField[] {
  return [...informationSections[section].fields, ...sourceFields];
}

function fieldSchema(field: InformationField) {
  let schema: z.ZodType<string | number>;
  switch (field.kind) {
    case "money":
    case "number":
      schema = z.number().int().min(field.minimum ?? 0).max(1_000_000_000);
      break;
    case "url":
      schema = z.string().url().max(2048).refine((value) => /^https?:\/\//i.test(value), "Use an HTTP or HTTPS URL.");
      break;
    case "date":
      schema = z.string().date();
      break;
    default:
      schema = z.string().trim().min(1).max(field.kind === "long" ? 2000 : 200);
  }
  return field.required ? schema : schema.optional();
}

function sectionSchema(section: InformationSection) {
  const shape = Object.fromEntries(informationFields(section).map((field) => [field.key, fieldSchema(field)]));
  return z.array(z.object(shape).strict()).max(200).optional();
}

export const collegeInformationSchema = z.object({
  admissions: sectionSchema("admissions"),
  dates: sectionSchema("dates"),
  cutoffs: sectionSchema("cutoffs"),
  fees: sectionSchema("fees"),
  placements: sectionSchema("placements"),
  scholarships: sectionSchema("scholarships"),
  rankings: sectionSchema("rankings"),
  campus: sectionSchema("campus")
}).strict().superRefine((information, context) => {
  information.dates?.forEach((row, index) => {
    if (typeof row.startOn === "string" && typeof row.endOn === "string" && row.endOn < row.startOn) {
      context.addIssue({ code: "custom", path: ["dates", index, "endOn"], message: "The deadline must be on or after the start date." });
    }
  });
});

export type CollegeInformation = z.infer<typeof collegeInformationSchema>;

export const collegeFaqSchema = z.object({
  question: z.string().trim().min(1).max(200),
  answer: z.string().trim().min(1).max(2000)
});
