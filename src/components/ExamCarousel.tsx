"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function ExamCarousel({ children }: { children: ReactNode }) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });

  useEffect(() => {
    const row = track.current;
    if (!row) return;

    function update() {
      if (!row) return;
      const previous = row.scrollLeft > 1;
      const next = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
      setEdges((current) => current.previous === previous && current.next === next ? current : { previous, next });
    }

    const observer = new ResizeObserver(update);
    observer.observe(row);
    if (row.firstElementChild) observer.observe(row.firstElementChild);
    row.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [children]);

  function scroll(direction: number) {
    const row = track.current;
    const first = row?.firstElementChild;
    if (!row || !first) return;
    const step = first.getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 0);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * step, behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <>
      <div id={id} className="top-exams-track" role="region" aria-label="Scrollable exam cards" tabIndex={0} ref={track}>
        {children}
      </div>
      {(edges.previous || edges.next) && <div className="top-exams-controls">
        <button className="btn btn-outline" type="button" aria-controls={id} disabled={!edges.previous} onClick={() => scroll(-1)}>Previous exams</button>
        <button className="btn btn-outline" type="button" aria-controls={id} disabled={!edges.next} onClick={() => scroll(1)}>Next exams</button>
      </div>}
    </>
  );
}
