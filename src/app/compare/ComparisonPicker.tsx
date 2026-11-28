"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { comparisonHref, comparisonKey, MAX_COMPARISON_OPTIONS, type ComparisonChoice } from "@/lib/college-compare";

export type ComparisonCollegeOption = {
  slug: string;
  name: string;
  city: string;
  programs: string[];
};

function emptySlots(choices: readonly ComparisonChoice[] = []) {
  return Array.from({ length: Math.max(2, choices.length) }, (_, index) => choices[index] ?? { slug: "" });
}

export function ComparisonPicker({ catalog, initialChoices }: {
  catalog: ComparisonCollegeOption[];
  initialChoices: ComparisonChoice[];
}) {
  const router = useRouter();
  const [choices, setChoices] = useState(() => emptySlots(initialChoices));
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function choose(index: number, choice: ComparisonChoice) {
    setError("");
    setChoices((current) => current.map((item, slot) => slot === index ? choice : item));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = choices.filter((choice) => choice.slug);
    if (selected.length < 2) {
      setError("Choose at least two colleges or programs.");
      return;
    }
    if (new Set(selected.map(comparisonKey)).size !== selected.length) {
      setError("Choose a different college or program for each option.");
      return;
    }
    setError("");
    startTransition(() => router.push(comparisonHref(selected), { scroll: false }));
  }

  function clear() {
    setChoices(emptySlots());
    setError("");
    if (initialChoices.length) startTransition(() => router.push(comparisonHref(), { scroll: false }));
  }

  return (
    <form className="comparison-picker" onSubmit={submit} aria-labelledby="comparison-picker-heading" aria-busy={pending}>
      <h2 id="comparison-picker-heading">Choose what to compare</h2>
      <div className="comparison-picker-options">
        {choices.map((choice, index) => {
          const college = catalog.find((item) => item.slug === choice.slug);
          return (
            <fieldset className="comparison-option" key={index} disabled={pending}>
              <legend>Option {index + 1}</legend>
              <label className="form-field">
                <span>College</span>
                <select
                  className="form-select"
                  value={choice.slug}
                  onChange={(event) => choose(index, { slug: event.target.value })}
                >
                  <option value="">Select a college</option>
                  {catalog.map((item) => <option key={item.slug} value={item.slug}>{item.name} · {item.city}</option>)}
                </select>
              </label>
              <label className="form-field">
                <span>Program</span>
                <select
                  className="form-select"
                  disabled={!college?.programs.length}
                  value={choice.program ?? ""}
                  onChange={(event) => choose(index, { slug: choice.slug, program: event.target.value || undefined })}
                >
                  <option value="">{college && !college.programs.length ? "College overview (no programs listed)" : "College overview"}</option>
                  {college?.programs.map((program) => <option key={program} value={program}>{program}</option>)}
                </select>
              </label>
              {index === 2 && (
                <button className="comparison-link-button" type="button" onClick={() => {
                  setChoices((current) => current.slice(0, 2));
                  setError("");
                }}>
                  Remove third option
                </button>
              )}
            </fieldset>
          );
        })}
      </div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <div className="comparison-actions">
        <button className="btn btn-primary" type="submit" disabled={pending || catalog.length === 0}>
          {pending ? "Updating…" : "Compare"}
        </button>
        {choices.length < MAX_COMPARISON_OPTIONS && (
          <button className="btn btn-outline" type="button" disabled={pending} onClick={() => setChoices((current) => [...current, { slug: "" }])}>
            Add third option
          </button>
        )}
        {(choices.some((choice) => choice.slug) || initialChoices.length > 0) && (
          <button className="comparison-link-button" type="button" onClick={clear} disabled={pending}>Clear</button>
        )}
      </div>
    </form>
  );
}
