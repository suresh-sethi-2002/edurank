import Link from "next/link";
import type { Prisma } from "@prisma/client";
import type { ReactNode } from "react";
import { CollegeLogo } from "@/components/CollegeLogo";
import { averageStudentRating } from "@/lib/format";
import { comparisonKey, type ComparisonChoice } from "@/lib/college-compare";
import { collegeInformationSchema, type CollegeInformation, type InformationRow } from "@/lib/college-information";

export const comparisonCollegeSelect = {
  slug: true,
  name: true,
  city: true,
  state: true,
  shortName: true,
  type: true,
  logoUrl: true,
  logoEmoji: true,
  naacGrade: true,
  affiliatedTo: true,
  approvedBy: true,
  rank: true,
  rankingYear: true,
  showInRanking: true,
  annualFees: true,
  placementRate: true,
  admissionLink: true,
  publicInformation: true,
  courses: { orderBy: [{ name: "asc" }, { id: "asc" }], select: { name: true, duration: true, fees: true, seats: true, eligibility: true } },
  facilities: { select: { hostel: true, labs: true, library: true, wifi: true, sports: true, cafeteria: true, medical: true, transport: true } },
  reviews: { where: { isApproved: true }, select: { overallRating: true } },
  placements: { orderBy: [{ year: "desc" }, { id: "asc" }], select: { year: true, highestPackage: true, averagePackage: true, placementRate: true } }
} satisfies Prisma.CollegeSelect;

export type ComparisonCollege = Prisma.CollegeGetPayload<{ select: typeof comparisonCollegeSelect }>;
export type ComparisonItem = {
  choice: ComparisonChoice;
  college: ComparisonCollege;
  course?: ComparisonCollege["courses"][number];
};

type ComparisonColumn = ComparisonItem & { information: CollegeInformation };
type ComparisonRow = { label: string; programOnly?: boolean; value: (item: ComparisonColumn) => ReactNode };

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
const facilityNames = {
  hostel: "Hostel",
  labs: "Labs",
  library: "Library",
  wifi: "Wi-Fi",
  sports: "Sports",
  cafeteria: "Cafeteria",
  medical: "Medical",
  transport: "Transport"
} as const;

function join(values: (string | number | null | undefined)[], separator = " · ") {
  return values.filter((value) => value !== null && value !== undefined && value !== "").join(separator);
}

function positiveAmount(amount: number | null | undefined) {
  return amount && amount > 0 ? currency.format(amount) : null;
}

function exactProgram(value: string) {
  return value.toLowerCase().replace(/\./g, "").replace(/[\s–-]+/g, " ").trim()
    .replace(/^btech in /, "btech ")
    .replace(/^btech cse$/, "btech computer science and engineering");
}

function undergraduateEngineering(value: string) {
  return /^btech(?: |$)/.test(value) && !/\bmtech\b|dual degree/.test(value);
}

function scopedRows(
  item: ComparisonColumn,
  section: "admissions" | "dates" | "fees" | "cutoffs" | "placements"
) {
  const rows = item.information[section] ?? [];
  if (!item.course) return rows;

  const program = exactProgram(item.course.name);
  return rows.filter((row) => {
    if (typeof row.program !== "string") return section === "dates";
    const scope = exactProgram(row.program);
    if (scope === program) return true;
    if (section === "cutoffs" || !undergraduateEngineering(program)) return false;
    // Broader placement data stays labeled with its published reporting scope.
    if (section === "placements") return /^btech$|^four year undergraduate programs(?: |$)/.test(scope);
    return /^btech(?:$| \(four year programs\)$| freshers,)/.test(scope);
  });
}

function datedValue(value: InformationRow[string]) {
  return typeof value === "string" ? date.format(new Date(value)) : undefined;
}

type RecordEntry = { title: string; context?: string; row: InformationRow; application?: boolean };

function RecordList({ entries }: { entries: RecordEntry[] }) {
  function renderItem({ title, context, row, application }: RecordEntry, index: number) {
    return (
      <li key={index}>
        <strong>{title}</strong>
        {context && <span className="comparison-context">{context}</span>}
        {(row.sourceUrl || row.verifiedOn || (application && row.applyUrl)) && (
          <span className="comparison-evidence">
            {typeof row.sourceUrl === "string" && <a href={row.sourceUrl} target="_blank" rel="noreferrer">Source</a>}
            {row.verifiedOn && <span>Checked {datedValue(row.verifiedOn)}</span>}
            {application && typeof row.applyUrl === "string" && <a href={row.applyUrl} target="_blank" rel="noreferrer">Official link</a>}
          </span>
        )}
      </li>
    );
  }

  return (
    <>
      <ul className="comparison-records">{entries.slice(0, 3).map(renderItem)}</ul>
      {entries.length > 3 && (
        <details className="comparison-more">
          <summary>Show {entries.length - 3} more</summary>
          <ul className="comparison-records">{entries.slice(3).map(renderItem)}</ul>
        </details>
      )}
    </>
  );
}

function records(rows: InformationRow[], format: (row: InformationRow) => Omit<RecordEntry, "row">) {
  return rows.length ? <RecordList entries={rows.map((row) => ({ ...format(row), row }))} /> : null;
}

const groups: { title: string; rows: ComparisonRow[] }[] = [
  {
    title: "College and program",
    rows: [
      { label: "Location", value: ({ college }) => join([college.city, college.state], ", ") },
      { label: "Institute type", value: ({ college }) => college.type },
      { label: "NAAC grade", value: ({ college }) => college.naacGrade },
      { label: "Affiliation and approval", value: ({ college }) => join([college.affiliatedTo, college.approvedBy]) },
      { label: "EduRank Odisha", value: ({ college }) => college.showInRanking && college.rank > 0 ? `#${college.rank} · ${college.rankingYear}` : null },
      {
        label: "External rankings",
        value: ({ information }) => records(information.rankings ?? [], (row) => ({
          title: join([row.agency, row.rank]),
          context: join([row.category, row.year])
        }))
      },
      {
        label: "Student rating",
        value: ({ college }) => {
          const rating = averageStudentRating(college.reviews);
          if (rating === undefined) return null;
          return `${rating.toFixed(1)} / 5 · ${college.reviews.length} ${college.reviews.length === 1 ? "review" : "reviews"}`;
        }
      },
      { label: "Duration", programOnly: true, value: ({ course }) => course?.duration },
      { label: "Seats", programOnly: true, value: ({ course }) => course?.seats || null },
      { label: "Program eligibility", programOnly: true, value: ({ course }) => course?.eligibility }
    ]
  },
  {
    title: "Fees and financial aid",
    rows: [
      { label: "College average annual fees", value: ({ college }) => positiveAmount(college.annualFees) },
      {
        label: "Recorded program fee",
        programOnly: true,
        value: ({ course }) => {
          const amount = positiveAmount(course?.fees);
          return amount ? <>{amount}<span className="comparison-context">Billing period unavailable</span></> : null;
        }
      },
      {
        label: "Fee breakdown",
        value: (item) => records(scopedRows(item, "fees"), (row) => ({
          title: join([row.item, typeof row.amount === "number" ? currency.format(row.amount) : undefined]),
          context: join([row.program, row.period, row.year, row.category])
        }))
      },
      {
        label: "College scholarships and waivers",
        value: ({ information }) => records(information.scholarships ?? [], (row) => ({
          title: String(row.name),
          context: join([row.eligibility, row.benefit]),
          application: true
        }))
      }
    ]
  },
  {
    title: "Admissions and cutoffs",
    rows: [
      {
        label: "Exams and application routes",
        value: (item) => records(scopedRows(item, "admissions"), (row) => ({
          title: join([row.exam, row.counselling]) || String(row.program),
          context: join([row.program, row.eligibility]),
          application: true
        }))
      },
      {
        label: "Admission dates",
        value: (item) => records(scopedRows(item, "dates"), (row) => ({
          title: String(row.event),
          context: join([join([datedValue(row.startOn), datedValue(row.endOn)], " – "), row.program, row.status])
        }))
      },
      {
        label: "Historical opening and closing ranks",
        value: (item) => records([...scopedRows(item, "cutoffs")].sort((first, second) => Number(second.year) - Number(first.year)), (row) => ({
          title: join([row.openingRank && `Opening ${row.openingRank}`, row.closingRank && `Closing ${row.closingRank}`]),
          context: join([row.program, row.exam, row.year, /^\d+$/.test(String(row.round)) ? `Round ${row.round}` : row.round, row.category, row.quota, row.seatPool])
        }))
      },
      {
        label: "College admissions link",
        value: ({ college }) => college.admissionLink && /^https?:\/\//i.test(college.admissionLink)
          ? <a href={college.admissionLink} target="_blank" rel="noreferrer">Visit admissions website</a>
          : null
      }
    ]
  },
  {
    title: "Placements and campus",
    rows: [
      {
        label: "Placement outcomes by reporting scope",
        value: (item) => records([...scopedRows(item, "placements")].sort((first, second) => Number(second.year) - Number(first.year)), (row) => ({
          title: join([row.metric, row.value]),
          context: join([row.program, row.year])
        }))
      },
      {
        label: "College placement history",
        value: ({ college }) => {
          const placement = college.placements.find((item) => item.averagePackage || item.highestPackage || item.placementRate);
          if (!placement) return college.placementRate > 0 ? `${college.placementRate}% placed (overall)` : null;
          return (
            <>
              {join([
                placement.averagePackage ? `Average ${placement.averagePackage} LPA` : undefined,
                placement.highestPackage ? `Highest ${placement.highestPackage} LPA` : undefined,
                placement.placementRate ? `${placement.placementRate}% placed` : undefined
              ])}
              <span className="comparison-context">Reported for {placement.year}</span>
            </>
          );
        }
      },
      {
        label: "Campus facilities",
        value: ({ college }) => {
          const keys = Object.keys(facilityNames) as (keyof typeof facilityNames)[];
          return keys.filter((key) => college.facilities[0]?.[key]).map((key) => facilityNames[key]).join(", ");
        }
      },
      {
        label: "Campus and hostel details",
        value: ({ information }) => records(information.campus ?? [], (row) => ({
          title: String(row.name),
          context: typeof row.description === "string" ? row.description : undefined
        }))
      }
    ]
  }
];

export function ComparisonTable({ items }: { items: ComparisonItem[] }) {
  const hasPrograms = items.some(({ course }) => course);
  const columns = items.map((item) => {
    const information = collegeInformationSchema.safeParse(item.college.publicInformation);
    return { ...item, information: information.success ? information.data : {} };
  });

  return (
    <div className="comparison-table-wrap" tabIndex={0} role="region" aria-label="Side-by-side comparison">
      <table className="comparison-table" style={{ minWidth: 128 + items.length * 210 }}>
        <colgroup><col className="comparison-label-column" />{items.map(({ choice }) => <col key={comparisonKey(choice)} />)}</colgroup>
        <thead>
          <tr>
            <th className="comparison-sticky" scope="col">Details</th>
            {columns.map(({ choice, college, course }) => (
              <th scope="col" key={comparisonKey(choice)}>
                <div className="comparison-college-heading">
                  <CollegeLogo college={college} />
                  <strong>{college.name}</strong>
                  <span>{course?.name ?? "College overview"}</span>
                  <Link href={`/colleges/${college.slug}`}>View profile</Link>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.title}>
            <tr className="comparison-group"><th colSpan={columns.length + 1} scope="rowgroup">{group.title}</th></tr>
            {group.rows.filter((row) => !row.programOnly || hasPrograms).map((row) => (
              <tr key={row.label}>
                <th className="comparison-sticky" scope="row">{row.label}</th>
                {columns.map((item) => (
                  <td key={comparisonKey(item.choice)}>
                    {row.value(item) || <span className="comparison-missing">{row.programOnly && !item.course ? "College overview" : "Unavailable"}</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
