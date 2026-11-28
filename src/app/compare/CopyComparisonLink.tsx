"use client";

import { useEffect, useRef, useState } from "react";

export function CopyComparisonLink({ href }: { href: string }) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState("");
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!fallback) return;
    field.current?.focus();
    field.current?.select();
  }, [fallback]);

  async function copy() {
    const url = new URL(href, window.location.origin).href;
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setFallback("");
        return;
      } catch {
        // A read-only field also works on browsers that restrict clipboard access.
      }
    }
    setCopied(false);
    setFallback(url);
  }

  return (
    <div className="comparison-share">
      <button className="btn btn-outline" type="button" onClick={copy}>Copy comparison link</button>
      {copied && <p role="status">Link copied.</p>}
      {fallback && (
        <label className="form-field">
          <span>Copy this link</span>
          <input className="form-input" ref={field} readOnly value={fallback} onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}
