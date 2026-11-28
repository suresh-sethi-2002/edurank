"use client";

import { useActionState } from "react";
import Link from "next/link";
import { examLevels, examModes } from "@/lib/exams";
import type { ExamFormState, ExamFormValues } from "./actions";

export type ArticleOption = { id: string; title: string; status: string; isActive: boolean };

export function ExamForm({ action, initial, articles, editing }: {
  action: (state: ExamFormState, formData: FormData) => Promise<ExamFormState>;
  initial: ExamFormValues;
  articles: ArticleOption[];
  editing: boolean;
}) {
  const [state, submit, pending] = useActionState(action, null);
  const values = state?.values ?? initial;

  return (
    <form action={submit} className="admin-panel exam-admin-form" id="exam-form">
      <h2>{editing ? "Edit exam" : "Add exam"}</h2>
      <div key={JSON.stringify(values)} className="exam-admin-fields">
        <label className="form-field"><span>Exam name</span><input className="form-input" name="name" defaultValue={values.name} minLength={2} maxLength={120} required /></label>
        <label className="form-field"><span>Mode</span><select className="form-select" name="mode" defaultValue={values.mode} required>
          <option value="" disabled>Choose a mode</option>
          {examModes.map((mode) => <option key={mode}>{mode}</option>)}
        </select></label>
        <label className="form-field"><span>Exam date (optional)</span><input className="form-input" name="examDate" type="date" defaultValue={values.examDate} /></label>
        <label className="form-field"><span>Exam level</span><select className="form-select" name="level" defaultValue={values.level} required>
          <option value="" disabled>Choose a level</option>
          {examLevels.map((level) => <option key={level}>{level}</option>)}
        </select></label>
        <label className="form-field"><span>Logo URL (optional)</span><input className="form-input" name="logoUrl" defaultValue={values.logoUrl} maxLength={2048} placeholder="https://… or /uploads/…" /></label>
        <label className="form-field"><span>Participating colleges (optional)</span><input className="form-input" name="participatingColleges" type="number" min={0} max={9999999} defaultValue={values.participatingColleges} /></label>
        {([
          ["applicationArticleId", "Application Process article"],
          ["infoArticleId", "Exam Info article"]
        ] as const).map(([field, label]) => (
          <label className="form-field" key={field}><span>{label}</span>
            <select className="form-select" name={field} defaultValue={values[field]}>
              <option value="">Choose an article</option>
              {articles.map((article) => <option key={article.id} value={article.id}>{article.title}{article.status !== "PUBLISHED" || !article.isActive ? " (unpublished)" : ""}</option>)}
            </select>
          </label>
        ))}
        <label className="form-field"><span>Display order</span><input className="form-input" name="sortOrder" type="number" min={0} max={9999} defaultValue={values.sortOrder} /><small>Lower numbers appear first.</small></label>
        <label className="exam-admin-publish"><input name="isPublished" type="checkbox" defaultChecked={values.isPublished} /> Publish on the homepage</label>
      </div>
      <p className="muted">Both links must point to published articles before the exam can appear on the homepage.</p>
      {state && <p className="auth-error" role="alert">{state.error}</p>}
      <div className="exam-admin-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save exam"}</button>
        {editing && <Link className="btn btn-outline" href="/admin/exams">Cancel edit</Link>}
      </div>
    </form>
  );
}
