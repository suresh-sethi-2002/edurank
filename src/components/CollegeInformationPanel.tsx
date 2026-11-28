import {
  informationSections,
  type InformationField,
  type InformationRow,
  type InformationSection
} from "@/lib/college-information";

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });

function displayValue(field: InformationField, value: InformationRow[string]) {
  if (value === undefined) return "—";
  if (field.kind === "money" && typeof value === "number") return currency.format(value);
  if (field.kind === "date" && typeof value === "string") return dateFormat.format(new Date(value));
  if (field.kind === "url" && typeof value === "string") {
    return <a href={value} target="_blank" rel="noreferrer">Apply on official site</a>;
  }
  return value;
}

function RecordSource({ row }: { row: InformationRow }) {
  return (
    <span className="college-record-source">
      {typeof row.sourceUrl === "string" && <a href={row.sourceUrl} target="_blank" rel="noreferrer">View source</a>}
      {typeof row.verifiedOn === "string" && <span>Checked {dateFormat.format(new Date(row.verifiedOn))}</span>}
    </span>
  );
}

export function CollegeInformationPanel({ section, rows = [], layout = "table" }: {
  section: InformationSection;
  rows?: readonly InformationRow[];
  layout?: "table" | "cards";
}) {
  const { title, empty } = informationSections[section];
  const fields: readonly InformationField[] = informationSections[section].fields;
  const columns = fields.filter((field) => rows.some((row) => row[field.key] !== undefined));
  const hasSources = rows.some((row) => row.sourceUrl || row.verifiedOn);

  return (
    <section className="college-information-section">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="muted">{empty}</p>
      ) : layout === "cards" ? (
        <div className="grid-2">
          {rows.map((row, index) => (
            <article key={index} className="card college-information-card">
              <h3>{displayValue(fields[0], row[fields[0].key])}</h3>
              <dl>
                {fields.slice(1).filter((field) => row[field.key] !== undefined).map((field) => (
                  <div key={field.key}>
                    <dt>{field.label}</dt>
                    <dd>{displayValue(field, row[field.key])}</dd>
                  </div>
                ))}
              </dl>
              {(row.sourceUrl || row.verifiedOn) && <RecordSource row={row} />}
            </article>
          ))}
        </div>
      ) : (
        <div className="college-table-scroll" tabIndex={0} role="region" aria-label={title}>
          <table className="college-information-table">
            <thead>
              <tr>
                {columns.map((field) => <th key={field.key} scope="col">{field.label}</th>)}
                {hasSources && <th scope="col">Source</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  {columns.map((field) => <td key={field.key}>{displayValue(field, row[field.key])}</td>)}
                  {hasSources && <td>{row.sourceUrl || row.verifiedOn ? <RecordSource row={row} /> : "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
