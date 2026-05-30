"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    fetch("/api/errors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        source: error.digest,
        path: window.location.pathname
      })
    }).catch(() => {});
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main className="auth-page">
          <div className="auth-card">
            <span className="tag">Error</span>
            <h1>Something went wrong</h1>
            <p className="muted">The error was recorded. Please try again.</p>
            <button className="btn btn-primary" onClick={reset}>Retry</button>
          </div>
        </main>
      </body>
    </html>
  );
}
