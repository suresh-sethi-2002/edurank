import type { ReactNode } from "react";
import type { College, CollegeFacility, CollegeFaq, CollegeGallery, CollegeReview, Course, PlacementDetail } from "@prisma/client";
import type { CollegeInformation } from "@/lib/college-information";
import { averageStudentRating, formatCurrency } from "@/lib/format";
import { CollegeInformationPanel } from "./CollegeInformationPanel";
import { CollegeCourseList } from "./CollegeCourseList";

type CollegeWithDetails = College & {
  courses: Course[];
  facilities: CollegeFacility[];
  faqs: CollegeFaq[];
  gallery: CollegeGallery[];
  reviews: CollegeReview[];
  placements: PlacementDetail[];
};

const facilities = {
  hostel: "Hostel",
  labs: "Labs",
  library: "Library",
  wifi: "Wi-Fi",
  sports: "Sports",
  cafeteria: "Cafeteria",
  medical: "Medical",
  transport: "Transport"
} as const;

function CollegeTable({ title, columns, children }: { title: string; columns: string[]; children: ReactNode }) {
  return (
    <div className="college-table-scroll" tabIndex={0} role="region" aria-label={title}>
      <table className="college-information-table">
        <thead><tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function CollegeProfileSections({ college, information }: { college: CollegeWithDetails; information: CollegeInformation }) {
  const availableFacilities = (Object.keys(facilities) as (keyof typeof facilities)[])
    .filter((key) => college.facilities[0]?.[key]);
  const averageReview = averageStudentRating(college.reviews);
  const address = (college.address || college.pinCode) && [college.address, college.city, college.state, college.pinCode].filter(Boolean).join(", ");

  const panels: { key: string; label: string; content: ReactNode }[] = [
    {
      key: "overview",
      label: "Overview",
      content: (
        <section className="college-information-section">
          <h2>About {college.name}</h2>
          <p className="college-profile-description">{college.description}</p>
        </section>
      )
    },
    {
      key: "courses",
      label: "Courses",
      content: (
        <section className="college-information-section">
          <h2>Courses offered</h2>
          <CollegeCourseList courses={college.courses.map(({ id, name, duration, fees, eligibility, seats }) => ({ id, name, duration, fees, eligibility, seats }))}
            college={{ name: college.name, slug: college.slug }} />
          {college.admissionLink && <a href={college.admissionLink} target="_blank" rel="noreferrer">Apply on the college website</a>}
        </section>
      )
    },
    {
      key: "fees",
      label: "Fees",
      content: (
        <div className="college-information-stack">
          <section className="college-information-section">
            <h2>Average annual fees</h2>
            {college.annualFees > 0
              ? <p className="college-profile-stat">{formatCurrency(college.annualFees)}</p>
              : <p className="muted">Average annual fees have not been published yet.</p>}
          </section>
          <CollegeInformationPanel section="fees" rows={information.fees} />
        </div>
      )
    },
    {
      key: "admissions",
      label: "Admissions",
      content: (
        <div className="college-information-stack">
          <CollegeInformationPanel section="admissions" rows={information.admissions} layout="cards" />
          <CollegeInformationPanel section="dates" rows={information.dates} />
          {college.admissionLink && <a href={college.admissionLink} target="_blank" rel="noreferrer">Visit the college admissions website</a>}
        </div>
      )
    },
    {
      key: "placements",
      label: "Placements",
      content: (
        <div className="college-information-stack">
          <section className="college-information-section">
            <h2>College placement history</h2>
            {college.placementRate > 0 && <p>Overall placement rate <strong>{college.placementRate}%</strong></p>}
            {college.placements.length ? (
              <CollegeTable title="College placement history" columns={["Year", "Average package", "Highest package", "Placement rate", "Top recruiters"]}>
                {college.placements.map((placement) => (
                  <tr key={placement.id}>
                    <th scope="row">{placement.year}</th>
                    <td>{placement.averagePackage ? `${placement.averagePackage} LPA` : "—"}</td>
                    <td>{placement.highestPackage ? `${placement.highestPackage} LPA` : "—"}</td>
                    <td>{placement.placementRate ? `${placement.placementRate}%` : "—"}</td>
                    <td>{placement.topRecruiters || "—"}</td>
                  </tr>
                ))}
              </CollegeTable>
            ) : <p className="muted">Yearly placement records have not been published yet.</p>}
          </section>
          <CollegeInformationPanel section="placements" rows={information.placements} />
        </div>
      )
    },
    {
      key: "facilities",
      label: "Facilities",
      content: (
        <div className="college-information-stack">
          <section className="college-information-section">
            <h2>Infrastructure and facilities</h2>
            {availableFacilities.length
              ? <ul className="college-facility-list">{availableFacilities.map((key) => <li key={key}>{facilities[key]}</li>)}</ul>
              : <p className="muted">Facility details have not been published yet.</p>}
          </section>
          {information.campus?.length ? <CollegeInformationPanel section="campus" rows={information.campus} layout="cards" /> : null}
        </div>
      )
    },
    {
      key: "gallery",
      label: "Gallery",
      content: (
        <section className="college-information-section">
          <h2>Photo gallery</h2>
          {college.gallery.length ? (
            <div className="grid-3">
              {college.gallery.map((image) => (
                <figure className="card college-gallery-photo" key={image.id}>
                  <img src={image.imageUrl} alt={image.caption || college.name} />
                  {image.caption && <figcaption>{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          ) : <p className="muted">No photos have been added yet.</p>}
        </section>
      )
    },
    {
      key: "reviews",
      label: "Reviews",
      content: (
        <section className="college-information-section">
          <h2>Student reviews</h2>
          {averageReview === undefined ? <p className="muted">No student reviews have been published yet.</p> : (
            <>
              <p><strong>{averageReview.toFixed(1)} / 5</strong> from {college.reviews.length} {college.reviews.length === 1 ? "review" : "reviews"}</p>
              <div className="college-information-stack">
                {college.reviews.map((review) => (
                  <article className="card college-information-card" key={review.id}>
                    <h3>{review.userName}</h3>
                    <p className="muted">{[review.userCourse, `${review.overallRating} / 5`].filter(Boolean).join(" · ")}</p>
                    <p className="college-profile-description">{review.reviewText}</p>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      )
    }
  ];

  if (information.cutoffs?.length) {
    panels.push({ key: "cutoffs", label: "Cutoffs", content: <CollegeInformationPanel section="cutoffs" rows={information.cutoffs} /> });
  }
  if (information.scholarships?.length) {
    panels.push({ key: "scholarships", label: "Scholarships", content: <CollegeInformationPanel section="scholarships" rows={information.scholarships} layout="cards" /> });
  }
  if (information.rankings?.length) {
    panels.push({ key: "rankings", label: "Rankings", content: <CollegeInformationPanel section="rankings" rows={information.rankings} /> });
  }
  if (college.faqs.length) {
    panels.push({
      key: "faqs",
      label: "FAQs",
      content: (
        <section className="college-information-section">
          <h2>Frequently asked questions</h2>
          {college.faqs.map((faq) => (
            <details className="college-editor-section" key={faq.id}>
              <summary>{faq.question}</summary>
              <p className="college-profile-description">{faq.answer}</p>
            </details>
          ))}
        </section>
      )
    });
  }

  return (
    <div className="college-profile-information">
      <div className="college-profile-nav-shell">
        <nav className="container college-profile-nav" aria-label="College information">
          {panels.map(({ key, label }) => <a key={key} href={`#college-panel-${key}`}>{label}</a>)}
        </nav>
      </div>
      <div className="container college-profile-layout">
        <div className="college-profile-sections">
          {panels.map(({ key, label, content }) => (
            <section className="college-profile-section" key={key} id={`college-panel-${key}`} aria-label={label}>
              {content}
            </section>
          ))}
        </div>
        <aside className="college-profile-sidebar" aria-label="College details">
          <section className="college-information-card">
            <h2>At a glance</h2>
            <dl>
              <div><dt>Institute type</dt><dd>{college.type}</dd></div>
              {college.courses.length > 0 && <div><dt>Programs listed</dt><dd>{college.courses.length}</dd></div>}
              {college.establishedYear ? <div><dt>Established</dt><dd>{college.establishedYear}</dd></div> : null}
              {college.naacGrade && <div><dt>NAAC grade</dt><dd>{college.naacGrade}</dd></div>}
              {college.studentCount ? <div><dt>Students</dt><dd>{college.studentCount.toLocaleString("en-IN")}</dd></div> : null}
              {college.annualFees > 0 && <div><dt>Average annual fees</dt><dd>{formatCurrency(college.annualFees)}</dd></div>}
            </dl>
          </section>
          {(address || college.website || college.email || college.phone) && (
            <section className="college-information-card" id="college-contact">
              <h2>Contact details</h2>
              <dl>
                {address && <div><dt>Address</dt><dd>{address}</dd></div>}
                {college.website && <div><dt>Website</dt><dd><a href={college.website} target="_blank" rel="noreferrer">Visit official website</a></dd></div>}
                {college.email && <div><dt>Email</dt><dd><a href={`mailto:${college.email}`}>{college.email}</a></dd></div>}
                {college.phone && <div><dt>Phone</dt><dd>{college.phone}</dd></div>}
              </dl>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
