"use client";

import { useState } from "react";
import type { College, Course, CollegeFacility, CollegeGallery, CollegeReview, PlacementDetail } from "@prisma/client";

type CollegeWithDetails = College & {
  courses: Course[];
  facilities: CollegeFacility[];
  gallery: CollegeGallery[];
  reviews: CollegeReview[];
  placements: PlacementDetail[];
};

export function CollegeDetailTabs({ college }: { college: CollegeWithDetails }) {
  const [activeTab, setActiveTab] = useState("Overview");

  const tabs = [
    "Overview", "Courses", "Fees", "Placements", "Facilities", "Gallery", "Reviews"
  ];

  return (
    <div style={{ marginTop: 32 }}>
      <div className="tabs" style={{ display: "flex", gap: 24, borderBottom: "1px solid #e2e8f0", overflowX: "auto", marginBottom: 32 }}>
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: "none",
              border: "none",
              borderBottom: activeTab === tab ? "2px solid var(--accent)" : "2px solid transparent",
              padding: "12px 0",
              fontSize: 15,
              fontWeight: activeTab === tab ? 600 : 500,
              color: activeTab === tab ? "var(--accent)" : "var(--muted)",
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="tab-content" style={{ minHeight: "400px" }}>
        {activeTab === "Overview" && (
          <div className="grid-2" style={{ gap: 32 }}>
            <div>
              <h2 style={{ fontSize: 24, marginBottom: 16 }}>About College</h2>
              <div style={{ lineHeight: 1.6, color: "#475569" }}>
                {college.description.split("\n").map((p, i) => <p key={i} style={{ marginBottom: 12 }}>{p}</p>)}
              </div>
            </div>
            
            <div>
              <div className="card" style={{ padding: 24, background: "#f8fafc" }}>
                <h3 style={{ fontSize: 18, marginBottom: 16 }}>Key Highlights</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px dashed #cbd5e1" }}>
                    <span className="muted">Institute Type</span>
                    <strong>{college.type}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px dashed #cbd5e1" }}>
                    <span className="muted">Established</span>
                    <strong>{college.establishedYear}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px dashed #cbd5e1" }}>
                    <span className="muted">NAAC Grade</span>
                    <strong>{college.naacGrade || "N/A"}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px dashed #cbd5e1" }}>
                    <span className="muted">Affiliation</span>
                    <strong>{college.affiliatedTo || "N/A"}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span className="muted">Approval</span>
                    <strong>{college.approvedBy || "N/A"}</strong>
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: 24, marginTop: 24 }}>
                <h3 style={{ fontSize: 18, marginBottom: 16 }}>Contact Information</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {college.website && (
                    <div><span className="muted" style={{ display: "block", fontSize: 13 }}>Website</span><a href={college.website} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>{college.website}</a></div>
                  )}
                  {college.email && (
                    <div><span className="muted" style={{ display: "block", fontSize: 13 }}>Email</span><a href={`mailto:${college.email}`}>{college.email}</a></div>
                  )}
                  {college.phone && (
                    <div><span className="muted" style={{ display: "block", fontSize: 13 }}>Phone</span><span>{college.phone}</span></div>
                  )}
                  {college.address && (
                    <div><span className="muted" style={{ display: "block", fontSize: 13 }}>Address</span><span>{college.address}, {college.city}, {college.state} {college.pinCode}</span></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Courses" && (
          <div>
            <h2 style={{ fontSize: 24, marginBottom: 24 }}>Courses Offered</h2>
            {college.courses.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Course Name</th>
                    <th>Duration</th>
                    <th>Eligibility</th>
                    <th>Total Fees</th>
                    <th>Seats</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {college.courses.map(course => (
                    <tr key={course.id}>
                      <td><strong>{course.name}</strong></td>
                      <td>{course.duration || "N/A"}</td>
                      <td>{course.eligibility || "N/A"}</td>
                      <td>{course.fees ? `₹${course.fees.toLocaleString('en-IN')}` : "N/A"}</td>
                      <td>{course.seats || "N/A"}</td>
                      <td>
                        {college.admissionLink ? (
                          <a href={college.admissionLink} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ padding: "4px 8px", fontSize: 12 }}>Apply Now</a>
                        ) : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>No courses listed yet.</p>
            )}
          </div>
        )}

        {activeTab === "Fees" && (
          <div className="card" style={{ padding: 32, textAlign: "center", maxWidth: 400, margin: "0 auto" }}>
            <h3 style={{ fontSize: 20, color: "var(--muted)", marginBottom: 8 }}>Average Annual Fees</h3>
            <div style={{ fontSize: 42, fontWeight: 700, color: "var(--accent)" }}>
              ₹{college.annualFees.toLocaleString('en-IN')}
            </div>
            <p className="muted" style={{ marginTop: 12 }}>Fees may vary based on course selection and quotas.</p>
          </div>
        )}

        {activeTab === "Placements" && (
          <div>
            <h2 style={{ fontSize: 24, marginBottom: 24 }}>Placement Statistics</h2>
            
            <div className="grid-3" style={{ marginBottom: 32 }}>
              <div className="card" style={{ padding: 24, textAlign: "center" }}>
                <div style={{ fontSize: 14, color: "var(--muted)", textTransform: "uppercase" }}>Placement Rate</div>
                <div style={{ fontSize: 32, fontWeight: "bold", marginTop: 8 }}>{college.placementRate || "N/A"}%</div>
              </div>
              <div className="card" style={{ padding: 24, textAlign: "center" }}>
                <div style={{ fontSize: 14, color: "var(--muted)", textTransform: "uppercase" }}>Rating</div>
                <div style={{ fontSize: 32, fontWeight: "bold", marginTop: 8 }}>⭐ {college.placementRating}/5</div>
              </div>
            </div>

            {college.placements.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Average Package</th>
                    <th>Highest Package</th>
                    <th>Placement %</th>
                    <th>Top Recruiters</th>
                  </tr>
                </thead>
                <tbody>
                  {college.placements.map(p => (
                    <tr key={p.id}>
                      <td><strong>{p.year}</strong></td>
                      <td>{p.averagePackage ? `${p.averagePackage} LPA` : "N/A"}</td>
                      <td>{p.highestPackage ? `${p.highestPackage} LPA` : "N/A"}</td>
                      <td>{p.placementRate ? `${p.placementRate}%` : "N/A"}</td>
                      <td>{p.topRecruiters || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Detailed placement records are not available.</p>
            )}
          </div>
        )}

        {activeTab === "Facilities" && (
          <div>
            <h2 style={{ fontSize: 24, marginBottom: 24 }}>Infrastructure & Facilities</h2>
            {college.facilities.length > 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
                {Object.entries(college.facilities[0]).map(([key, value]) => {
                  if (typeof value === 'boolean' && value) {
                    return (
                      <div key={key} className="card" style={{ padding: "16px 24px", display: "flex", flexDirection: "column", alignItems: "center", minWidth: 120 }}>
                        <span style={{ fontSize: 24, marginBottom: 8 }}>✔️</span>
                        <span style={{ textTransform: "capitalize", fontWeight: 500 }}>{key}</span>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            ) : (
              <p>Facility details are not available.</p>
            )}
          </div>
        )}
        
        {activeTab === "Gallery" && (
          <div>
             <h2 style={{ fontSize: 24, marginBottom: 24 }}>Photo Gallery</h2>
             {college.gallery.length > 0 ? (
               <div className="grid-3" style={{ gap: 16 }}>
                 {college.gallery.map(img => (
                   <div key={img.id} style={{ borderRadius: 8, overflow: "hidden", height: 200 }}>
                     <img src={img.imageUrl} alt={img.caption || college.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                   </div>
                 ))}
               </div>
             ) : (
               <p>No photos available.</p>
             )}
          </div>
        )}

        {activeTab === "Reviews" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 24 }}>Student Reviews</h2>
              <div style={{ fontSize: 20, fontWeight: "bold" }}>⭐ {college.overallRating.toFixed(1)} / 5</div>
            </div>

            {college.reviews.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {college.reviews.map(review => (
                  <div key={review.id} className="card" style={{ padding: 24 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                      <div>
                        <strong>{review.userName}</strong>
                        {review.userCourse && <span className="muted" style={{ marginLeft: 8, fontSize: 13 }}>{review.userCourse}</span>}
                      </div>
                      <div style={{ color: "#eab308", fontWeight: "bold" }}>⭐ {review.overallRating}/5</div>
                    </div>
                    <p style={{ color: "#475569", lineHeight: 1.5 }}>{review.reviewText}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>No reviews yet.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
