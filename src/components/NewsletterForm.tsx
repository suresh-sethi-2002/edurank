"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });
    setPending(false);
    if (response.ok) {
      setEmail("");
      setMessage("Subscribed successfully.");
    } else {
      setMessage("Please enter a valid email address.");
    }
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
      <div style={{ display: "flex", gap: 10 }}>
        <input
          className="form-input"
          type="email"
          value={email}
          placeholder="Enter your email address"
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <button className="btn btn-accent" disabled={pending} type="submit">
          {pending ? "Saving" : "Subscribe"}
        </button>
      </div>
      {message ? <p className="muted" style={{ fontSize: 13 }}>{message}</p> : null}
    </form>
  );
}
