"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { callbackWindows, counsellingCourses } from "@/lib/counselling-options";

export function CounsellingForm({ inline = false }: { inline?: boolean }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const requestId = useRef<string>(undefined);
  const [pending, setPending] = useState(false);
  const [received, setReceived] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    requestId.current ??= globalThis.crypto?.randomUUID?.();
    setPending(true);
    setError("");

    try {
      const response = await fetch("/api/counselling", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, requestId: requestId.current, consent: fields.consent === "on" })
      });
      if (response.ok) {
        form.reset();
        requestId.current = undefined;
        setReceived(true);
      } else if (response.status === 400) {
        setError("Check your details and enter a valid 10-digit Indian mobile number.");
      } else if (response.status === 429) {
        setError("Too many requests. Wait a minute before trying again.");
      } else {
        setError("We couldn’t save your request. Please try again.");
      }
    } catch {
      setError("We couldn’t connect. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const form = (
    <div className="counselling-panel">
      <div className="counselling-heading">
        <h2 id={titleId}>Request a counselling call</h2>
        {!inline && <button className="counselling-close" type="button" aria-label="Close counselling form" onClick={() => dialog.current?.close()}>×</button>}
      </div>
      {received ? <p role="status">Your request was received. Our team will use your preferred time to plan the call.</p> : (
        <form onSubmit={submit} aria-busy={pending}>
          <div className="counselling-fields">
            <label>Full name<input ref={nameField} name="name" className="form-input" autoComplete="name" required minLength={2} maxLength={100} /></label>
            <label>Mobile number<input name="mobile" className="form-input" type="tel" autoComplete="tel" required maxLength={24} placeholder="10-digit mobile number" /></label>
            <label>Course or stream<select name="course" className="form-select" defaultValue="" required>
              <option value="" disabled>Choose your area of study</option>
              {counsellingCourses.map((course) => <option key={course}>{course}</option>)}
            </select></label>
            <label>Preferred callback time (IST)<select name="callback" className="form-select" defaultValue="" required>
              <option value="" disabled>Choose a time window</option>
              {callbackWindows.map((window) => <option key={window}>{window}</option>)}
            </select></label>
            <label>City (optional)<input name="city" className="form-input" autoComplete="address-level2" maxLength={100} /></label>
            <label className="counselling-message">What would you like help with? (optional)<textarea name="message" className="form-textarea" maxLength={500} rows={3} /></label>
          </div>
          <label className="counselling-consent"><input name="consent" type="checkbox" required />
            <span>I agree that EduRank Odisha may call me about this request. <Link href="/privacy">Privacy</Link></span>
          </label>
          {error && <p className="counselling-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Sending…" : "Request callback"}</button>
        </form>
      )}
    </div>
  );

  if (inline) return form;

  return (
    <>
      <button type="button" className="btn btn-primary home-counselling-button" aria-haspopup="dialog" onClick={() => {
        setReceived(false);
        setError("");
        dialog.current?.showModal();
        nameField.current?.focus();
      }}>Need counselling?</button>
      <dialog className="counselling-dialog" ref={dialog} aria-labelledby={titleId}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        {form}
      </dialog>
    </>
  );
}
