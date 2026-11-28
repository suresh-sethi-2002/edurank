"use client";

import Link from "next/link";
import { useState } from "react";
import type { Course } from "@prisma/client";
import { comparisonHref } from "@/lib/college-compare";
import { formatCurrency } from "@/lib/format";

export function CollegeCourseList({ courses, college }: {
  courses: Pick<Course, "id" | "name" | "duration" | "fees" | "eligibility" | "seats">[];
  college: { name: string; slug: string };
}) {
  const [query, setQuery] = useState("");
  const matches = courses.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()));

  if (!courses.length) return <p className="muted">Courses have not been added yet.</p>;

  return (
    <>
      {courses.length > 1 && (
        <input type="search" className="form-input college-course-search" aria-label="Search courses" placeholder="Search courses"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      )}
      {matches.length === 0 && <p className="muted" role="status">No courses match your search.</p>}
      <div className="college-course-list">
        {matches.map((course) => (
          <article className="college-course-card" key={course.id}>
            <h3>{course.name}</h3>
            <dl>
              {course.duration && <div><dt>Duration</dt><dd>{course.duration}</dd></div>}
              {course.fees && course.fees > 0 ? <div><dt>Recorded fee</dt><dd>{formatCurrency(course.fees)}</dd></div> : null}
              {course.seats && course.seats > 0 ? <div><dt>Seats</dt><dd>{course.seats}</dd></div> : null}
              {course.eligibility && <div className="college-course-eligibility"><dt>Eligibility</dt><dd>{course.eligibility}</dd></div>}
            </dl>
            <Link href={comparisonHref([{ slug: college.slug, program: course.name }])} aria-label={`Compare ${course.name} at ${college.name}`}>Compare course</Link>
          </article>
        ))}
      </div>
    </>
  );
}
