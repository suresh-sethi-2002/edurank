"use client";

import { useEffect } from "react";

export function RecordComparison({ slugs }: { slugs: string[] }) {
  useEffect(() => {
    const colleges = [...new Set(slugs)].sort();
    const pairs = colleges.flatMap((first, index) => colleges.slice(index + 1).map((second) => [first, second]));
    const storageKey = (pair: string[]) => `study_odisha:compared:${pair.join(":")}`;

    try {
      const pending = pairs.filter((pair) => !sessionStorage.getItem(storageKey(pair)));
      if (!pending.length) return;
      pending.forEach((pair) => sessionStorage.setItem(storageKey(pair), "1"));
      void fetch("/api/comparison-selection", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pending), keepalive: true
      }).then((response) => {
        if (!response.ok) pending.forEach((pair) => sessionStorage.removeItem(storageKey(pair)));
      }, () => pending.forEach((pair) => sessionStorage.removeItem(storageKey(pair))));
    } catch {
      // Comparison remains available when browser storage is restricted.
    }
  }, [slugs]);

  return null;
}
