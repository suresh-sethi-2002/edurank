"use client";

import { z } from "zod";
import {
  collegeFaqSchema,
  collegeInformationSchema,
  informationFields,
  informationKeys,
  informationSections,
  type InformationField,
  type InformationSection
} from "@/lib/college-information";

type DraftRow = Record<string, string>;
type Draft = Partial<Record<InformationSection | "faqs", DraftRow[]>>;

const faqFields: readonly InformationField[] = [
  { key: "question", label: "Question", required: true },
  { key: "answer", label: "Answer", kind: "long", required: true }
];

export function initialInformationDraft(information: unknown, faqs: { question: string; answer: string }[] = []): Draft {
  const result = collegeInformationSchema.safeParse(information);
  const draft: Draft = { faqs: faqs.map(({ question, answer }) => ({ question, answer })) };
  if (!result.success) return draft;

  for (const section of informationKeys) {
    draft[section] = result.data[section]?.map((row) => Object.fromEntries(
      Object.entries(row).map(([key, value]) => [key, String(value ?? "")])
    ));
  }
  return draft;
}

function readDraftRow(row: DraftRow, fields: readonly InformationField[]) {
  const data: Record<string, string | number> = {};
  for (const field of fields) {
    const value = row[field.key]?.trim();
    if (!value) continue;
    data[field.key] = field.kind === "number" || field.kind === "money" ? Number(value) : value;
  }
  return data;
}

export function parseInformationDraft(draft: Draft) {
  const entries = Object.fromEntries(informationKeys.map((section) => [
    section,
    (draft[section] ?? []).map((row) => readDraftRow(row, informationFields(section)))
  ]));
  const parsed = collegeInformationSchema.safeParse(entries);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const [section, index, key] = issue.path as [InformationSection?, number?, string?];
    const field = section && informationFields(section).find((item) => item.key === key);
    const title = section ? informationSections[section].title : "Public information";
    const row = typeof index === "number" ? `, row ${index + 1}` : "";
    return { error: `${title}${row}${field ? `, ${field.label}` : ""}: ${issue.message}` };
  }

  const faqs = z.array(collegeFaqSchema).max(100).safeParse(
    (draft.faqs ?? []).map((row) => readDraftRow(row, faqFields))
  );
  if (!faqs.success) return { error: "Each FAQ needs a question and answer. Use up to 100 FAQs." };
  return { publicInformation: parsed.data, faqs: faqs.data };
}

function RowEditor({ title, itemLabel, fields, rows, limit, onChange }: {
  title: string;
  itemLabel: string;
  fields: readonly InformationField[];
  rows: DraftRow[];
  limit: number;
  onChange: (rows: DraftRow[]) => void;
}) {
  return (
    <details className="college-editor-section" open={rows.length > 0 || undefined}>
      <summary>{title} <span className="muted">({rows.length})</span></summary>
      {rows.map((row, index) => (
        <fieldset key={index} className="college-editor-row">
          <legend>{title} {index + 1}</legend>
          <div className="form-grid">
            {fields.map((field) => {
              const change = (value: string) => onChange(rows.map((item, position) =>
                position === index ? { ...item, [field.key]: value } : item
              ));
              return (
                <label className="form-field" key={field.key}>
                  <span>{field.label}{field.required && " *"}</span>
                  {field.kind === "long" ? (
                    <textarea className="form-textarea" rows={3} value={row[field.key] ?? ""} onChange={(event) => change(event.target.value)} />
                  ) : (
                    <input
                      className="form-input"
                      type={field.kind === "money" || field.kind === "number" ? "number" : field.kind === "date" || field.kind === "url" ? field.kind : "text"}
                      min={field.minimum ?? (field.kind === "money" ? 0 : undefined)}
                      value={row[field.key] ?? ""}
                      onChange={(event) => change(event.target.value)}
                    />
                  )}
                </label>
              );
            })}
          </div>
          <button type="button" className="btn btn-outline" onClick={() => onChange(rows.filter((_, position) => position !== index))}>
            Remove {itemLabel}
          </button>
        </fieldset>
      ))}
      <button type="button" className="btn btn-outline" disabled={rows.length >= limit} onClick={() => onChange([...rows, {}])}>
        Add {itemLabel}
      </button>
    </details>
  );
}

export function CollegeInformationEditor({ draft, onChange }: { draft: Draft; onChange: (draft: Draft) => void }) {
  return (
    <div className="college-information-stack">
      <p className="muted">Link to the official notice or report and enter the last-checked date when available. Use the placement metric’s reporting scope and the fee’s billing period.</p>
      {informationKeys.map((section) => (
        <RowEditor
          key={section}
          title={informationSections[section].title}
          itemLabel={informationSections[section].itemLabel}
          fields={informationFields(section)}
          rows={draft[section] ?? []}
          limit={200}
          onChange={(rows) => onChange({ ...draft, [section]: rows })}
        />
      ))}
      <RowEditor
        title="Frequently asked questions"
        itemLabel="FAQ"
        fields={faqFields}
        rows={draft.faqs ?? []}
        limit={100}
        onChange={(rows) => onChange({ ...draft, faqs: rows })}
      />
    </div>
  );
}
