"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CollegeInformationEditor, initialInformationDraft, parseInformationDraft } from "./CollegeInformationEditor";

const TABS = [
  "Basic Information", "Location", "Contact", "Courses", "Placement", "Ranking", "Facilities", "Gallery", "Public Information"
];

export function CollegeForm({ initialData }: { initialData?: any }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(TABS[0]);
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    shortName: initialData?.shortName || "",
    type: initialData?.type || "Government",
    establishedYear: initialData?.establishedYear || "",
    studentCount: initialData?.studentCount ?? "",
    affiliatedTo: initialData?.affiliatedTo || "",
    approvedBy: initialData?.approvedBy || "",
    naacGrade: initialData?.naacGrade || "",
    description: initialData?.description || "",
    
    // Images
    logoUrl: initialData?.logoUrl || "",
    bannerUrl: initialData?.bannerUrl || "",
    
    // Location
    state: initialData?.state || "Odisha",
    city: initialData?.city || "",
    address: initialData?.address || "",
    pinCode: initialData?.pinCode || "",
    
    // Contact
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    website: initialData?.website || "",
    admissionLink: initialData?.admissionLink || "",
    brochureUrl: initialData?.brochureUrl || "",
    annualFees: initialData?.annualFees || "",
    
    // Ranking
    rank: initialData?.rank || "",
    rankingScore: initialData?.rankingScore || "",
    overallRating: initialData?.overallRating || "",
    placementRating: initialData?.placementRating || "",
    facilityRating: initialData?.facilityRating || "",
    rankingYear: initialData?.rankingYear || 2026,
    
    // Placement
    placementRate: initialData?.placementRate || "",
    
    // Booleans
    isFeatured: initialData?.isFeatured ?? false,
    isPublished: initialData?.isPublished ?? true,
    showInRanking: initialData?.showInRanking ?? true,
    autonomous: initialData?.autonomous ?? false,
    
    // Arrays for relations (simple versions for form)
    courses: initialData?.courses || [],
    placements: initialData?.placements || [],
    facilities: initialData?.facilities?.[0] || { hostel: false, labs: false, library: false, wifi: false, sports: false, cafeteria: false, medical: false },
    gallery: initialData?.gallery || [],
  });
  
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [information, setInformation] = useState(() => initialInformationDraft(initialData?.publicInformation, initialData?.faqs));
  const [informationEdited, setInformationEdited] = useState(false);

  // Helper states for new items
  const [newCourse, setNewCourse] = useState({ name: "", duration: "", fees: "", eligibility: "", seats: "" });
  const [newPlacement, setNewPlacement] = useState({ year: "", averagePackage: "", highestPackage: "", placementRate: "", topRecruiters: "" });
  const [newGallery, setNewGallery] = useState({ imageUrl: "", caption: "" });

  const handleAddCourse = () => {
    if (!newCourse.name) return;
    setFormData({
      ...formData,
      courses: [
        ...formData.courses,
        {
          ...newCourse,
          fees: newCourse.fees ? Number(newCourse.fees) : null,
          seats: Number(newCourse.seats) || null
        }
      ]
    });
    setNewCourse({ name: "", duration: "", fees: "", eligibility: "", seats: "" });
  };
  
  const handleAddPlacement = () => {
    if (!newPlacement.year) return;
    setFormData({ ...formData, placements: [...formData.placements, { ...newPlacement, year: Number(newPlacement.year), averagePackage: Number(newPlacement.averagePackage) || 0, highestPackage: Number(newPlacement.highestPackage) || 0, placementRate: Number(newPlacement.placementRate) || 0 }] });
    setNewPlacement({ year: "", averagePackage: "", highestPackage: "", placementRate: "", topRecruiters: "" });
  };

  const handleAddGallery = () => {
    if (!newGallery.imageUrl) return;
    setFormData({ ...formData, gallery: [...formData.gallery, newGallery] });
    setNewGallery({ imageUrl: "", caption: "" });
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaveError("");
    const details = informationEdited ? parseInformationDraft(information) : undefined;
    if (details?.error) {
      setSaveError(details.error);
      setActiveTab("Public Information");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/colleges${initialData?.id ? `/${initialData.id}` : ""}`, {
        method: initialData?.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          ...(details && { publicInformation: details.publicInformation, faqs: details.faqs }),
          annualFees: Number(formData.annualFees) || 0,
          establishedYear: formData.establishedYear ? Number(formData.establishedYear) : undefined,
          studentCount: formData.studentCount === "" ? null : Number(formData.studentCount),
          rank: formData.rank ? Number(formData.rank) : 0,
          rankingScore: formData.rankingScore ? Number(formData.rankingScore) : 0,
          overallRating: formData.overallRating ? Number(formData.overallRating) : 0,
          placementRating: formData.placementRating ? Number(formData.placementRating) : 0,
          facilityRating: formData.facilityRating ? Number(formData.facilityRating) : 0,
          placementRate: formData.placementRate ? Number(formData.placementRate) : 0,
          rankingYear: formData.rankingYear ? Number(formData.rankingYear) : 2026,
        })
      });
      if (res.ok) {
        router.push("/admin/colleges");
        router.refresh();
      } else {
        const errorData = await res.json();
        setSaveError("Could not save college. " + JSON.stringify(errorData.error));
      }
    } catch (e) {
      setSaveError("Could not save college. Please try again.");
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="tabs" style={{ display: "flex", gap: 16, borderBottom: "1px solid #ddd", marginBottom: 24, overflowX: "auto" }}>
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            style={{
              padding: "12px 16px",
              background: "none",
              border: "none",
              borderBottom: activeTab === tab ? "2px solid var(--accent)" : "2px solid transparent",
              color: activeTab === tab ? "var(--accent)" : "inherit",
              fontWeight: activeTab === tab ? 600 : 400,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="tab-content" style={{ minHeight: "400px" }}>
        {activeTab === "Basic Information" && (
          <div className="form-grid">
            <label className="form-field">
              <span>College Name *</span>
              <input className="form-input" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Short Name / Acronym *</span>
              <input className="form-input" required value={formData.shortName} onChange={(e) => setFormData({ ...formData, shortName: e.target.value })} />
            </label>
            
            <label className="form-field">
              <span>Logo URL</span>
              <input className="form-input" placeholder="https://..." value={formData.logoUrl} onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Banner Image URL</span>
              <input className="form-input" placeholder="https://..." value={formData.bannerUrl} onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })} />
            </label>

            <label className="form-field">
              <span>College Type</span>
              <select className="form-select" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
                <option value="Government">Government</option>
                <option value="Private">Private</option>
                <option value="Autonomous">Autonomous</option>
                <option value="Deemed University">Deemed University</option>
              </select>
            </label>
            <label className="form-field">
              <span>Established Year</span>
              <input className="form-input" type="number" value={formData.establishedYear} onChange={(e) => setFormData({ ...formData, establishedYear: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Affiliated University</span>
              <input className="form-input" value={formData.affiliatedTo} onChange={(e) => setFormData({ ...formData, affiliatedTo: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Student count</span>
              <input className="form-input" type="number" min="0" value={formData.studentCount} onChange={(e) => setFormData({ ...formData, studentCount: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Approval (e.g. AICTE, UGC)</span>
              <input className="form-input" value={formData.approvedBy} onChange={(e) => setFormData({ ...formData, approvedBy: e.target.value })} />
            </label>
            <label className="form-field">
              <span>NAAC Grade</span>
              <input className="form-input" value={formData.naacGrade} onChange={(e) => setFormData({ ...formData, naacGrade: e.target.value })} />
            </label>
            <label className="form-field" style={{ gridColumn: "1 / -1" }}>
              <span>About College (Description) *</span>
              <textarea className="form-textarea" rows={6} required value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </label>
            
            <div style={{ gridColumn: "1 / -1", display: "flex", gap: 24, marginTop: 12 }}>
              <label className="form-field" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <input type="checkbox" checked={formData.autonomous} onChange={(e) => setFormData({ ...formData, autonomous: e.target.checked })} />
                <span>Autonomous</span>
              </label>
              <label className="form-field" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <input type="checkbox" checked={formData.showInRanking} onChange={(e) => setFormData({ ...formData, showInRanking: e.target.checked })} />
                <span>Show in Ranking</span>
              </label>
              <label className="form-field" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <input type="checkbox" checked={formData.isFeatured} onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })} />
                <span>Featured College</span>
              </label>
              <label className="form-field" style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <input type="checkbox" checked={formData.isPublished} onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })} />
                <span>Published</span>
              </label>
            </div>
          </div>
        )}

        {activeTab === "Location" && (
          <div className="form-grid">
            <label className="form-field">
              <span>State</span>
              <input className="form-input" value={formData.state} onChange={(e) => setFormData({ ...formData, state: e.target.value })} />
            </label>
            <label className="form-field">
              <span>City *</span>
              <input className="form-input" required value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
            </label>
            <label className="form-field">
              <span>PIN Code</span>
              <input className="form-input" value={formData.pinCode} onChange={(e) => setFormData({ ...formData, pinCode: e.target.value })} />
            </label>
            <label className="form-field" style={{ gridColumn: "1 / -1" }}>
              <span>Full Address</span>
              <textarea className="form-textarea" rows={3} value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
            </label>
          </div>
        )}

        {activeTab === "Contact" && (
          <div className="form-grid">
            <label className="form-field">
              <span>Institute Email</span>
              <input className="form-input" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Institute Phone</span>
              <input className="form-input" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Institute Website</span>
              <input className="form-input" type="url" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Admission Link</span>
              <input className="form-input" type="url" value={formData.admissionLink} onChange={(e) => setFormData({ ...formData, admissionLink: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Brochure URL</span>
              <input className="form-input" value={formData.brochureUrl} onChange={(e) => setFormData({ ...formData, brochureUrl: e.target.value })} />
            </label>
          </div>
        )}
        
        {activeTab === "Ranking" && (
          <div className="form-grid">
            <label className="form-field">
              <span>EduRank Odisha Rank</span>
              <input className="form-input" type="number" value={formData.rank} onChange={(e) => setFormData({ ...formData, rank: e.target.value })} />
            </label>
            <label className="form-field">
              <span>EduRank Odisha Score (Out of 100)</span>
              <input className="form-input" type="number" step="0.1" value={formData.rankingScore} onChange={(e) => setFormData({ ...formData, rankingScore: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Overall Rating (Out of 5)</span>
              <input className="form-input" type="number" step="0.1" value={formData.overallRating} onChange={(e) => setFormData({ ...formData, overallRating: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Placement Rating (Out of 5)</span>
              <input className="form-input" type="number" step="0.1" value={formData.placementRating} onChange={(e) => setFormData({ ...formData, placementRating: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Facility Rating (Out of 5)</span>
              <input className="form-input" type="number" step="0.1" value={formData.facilityRating} onChange={(e) => setFormData({ ...formData, facilityRating: e.target.value })} />
            </label>
            <label className="form-field">
              <span>Ranking Year</span>
              <input className="form-input" type="number" value={formData.rankingYear} onChange={(e) => setFormData({ ...formData, rankingYear: e.target.value })} />
            </label>
          </div>
        )}

        {activeTab === "Courses" && (
          <div>
            <label className="form-field" style={{ marginBottom: 24, maxWidth: 320 }}>
              <span>Average Annual Fees (INR)</span>
              <input className="form-input" type="number" min="0" value={formData.annualFees} onChange={(e) => setFormData({ ...formData, annualFees: e.target.value })} />
            </label>
            <div style={{ marginBottom: 24 }}>
              <h4>Added Courses</h4>
              <ul style={{ listStyle: "none", padding: 0, margin: "12px 0 0" }}>
                {formData.courses.map((c: any, i: number) => (
                  <li key={i} style={{ padding: 12, border: "1px solid #eee", marginBottom: 8, borderRadius: 6, display: "grid", gridTemplateColumns: "minmax(180px, 1.5fr) minmax(140px, 1fr) minmax(140px, 1fr) minmax(80px, auto)", gap: 12, alignItems: "center" }}>
                    <div>
                      <strong>{c.name}</strong>
                      <div className="muted" style={{ fontSize: 12 }}>{c.duration || "Duration not set"}</div>
                    </div>
                    <span>{c.eligibility || "Eligibility not set"}</span>
                    <span>{c.seats ? `${c.seats} seats` : "Seats not set"} | {c.fees ? `₹${c.fees}` : "Fees not set"}</span>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: "6px 10px", fontSize: 12 }}
                      onClick={() => setFormData({ ...formData, courses: formData.courses.filter((_: any, courseIndex: number) => courseIndex !== i) })}
                    >
                      Remove
                    </button>
                  </li>
                ))}
                {formData.courses.length === 0 && <li className="muted">No courses added.</li>}
              </ul>
            </div>
            <div style={{ padding: 16, background: "#f9fafb", borderRadius: 8 }}>
              <h4>Add New Course</h4>
              <div className="form-grid" style={{ marginTop: 12 }}>
                <input className="form-input" placeholder="Course Name (e.g. B.Tech CSE)" value={newCourse.name} onChange={e => setNewCourse({...newCourse, name: e.target.value})} />
                <input className="form-input" placeholder="Duration (e.g. 4 Years)" value={newCourse.duration} onChange={e => setNewCourse({...newCourse, duration: e.target.value})} />
                <input className="form-input" type="number" min="0" placeholder="Recorded course fee (INR)" value={newCourse.fees} onChange={e => setNewCourse({...newCourse, fees: e.target.value})} />
                <input className="form-input" placeholder="Eligibility (e.g. 10+2 with PCM)" value={newCourse.eligibility} onChange={e => setNewCourse({...newCourse, eligibility: e.target.value})} />
                <input className="form-input" type="number" placeholder="Seats" value={newCourse.seats} onChange={e => setNewCourse({...newCourse, seats: e.target.value})} />
                <button type="button" className="btn btn-primary" onClick={handleAddCourse}>Add Course</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Placement" && (
          <div>
            <label className="form-field" style={{ marginBottom: 24, maxWidth: 320 }}>
              <span>Overall Placement Rate (%)</span>
              <input className="form-input" type="number" min="0" max="100" step="any" value={formData.placementRate} onChange={(e) => setFormData({ ...formData, placementRate: e.target.value })} />
            </label>
            <div style={{ marginBottom: 24 }}>
              <h4>Placement Records</h4>
              <ul style={{ listStyle: "none", padding: 0, margin: "12px 0 0" }}>
                {formData.placements.map((p: any, i: number) => (
                  <li key={i} style={{ padding: 12, border: "1px solid #eee", marginBottom: 8, borderRadius: 6 }}>
                    <strong>{p.year}</strong>: {p.placementRate}% Placed | Avg: {p.averagePackage}LPA | High: {p.highestPackage}LPA
                    <div className="muted" style={{ fontSize: 12 }}>Recruiters: {p.topRecruiters}</div>
                  </li>
                ))}
                {formData.placements.length === 0 && <li className="muted">No placement records.</li>}
              </ul>
            </div>
            <div style={{ padding: 16, background: "#f9fafb", borderRadius: 8 }}>
              <h4>Add Placement Record</h4>
              <div className="form-grid" style={{ marginTop: 12 }}>
                <input className="form-input" type="number" placeholder="Year (e.g. 2024)" value={newPlacement.year} onChange={e => setNewPlacement({...newPlacement, year: e.target.value})} />
                <input className="form-input" type="number" placeholder="Placement Rate (%)" value={newPlacement.placementRate} onChange={e => setNewPlacement({...newPlacement, placementRate: e.target.value})} />
                <input className="form-input" type="number" step="0.1" placeholder="Avg Package (LPA)" value={newPlacement.averagePackage} onChange={e => setNewPlacement({...newPlacement, averagePackage: e.target.value})} />
                <input className="form-input" type="number" step="0.1" placeholder="Highest Package (LPA)" value={newPlacement.highestPackage} onChange={e => setNewPlacement({...newPlacement, highestPackage: e.target.value})} />
                <input className="form-input" style={{ gridColumn: "1 / -1" }} placeholder="Top Recruiters (Comma separated)" value={newPlacement.topRecruiters} onChange={e => setNewPlacement({...newPlacement, topRecruiters: e.target.value})} />
                <button type="button" className="btn btn-primary" onClick={handleAddPlacement} style={{ gridColumn: "1 / -1" }}>Add Record</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Facilities" && (
          <div>
            <p className="muted" style={{ marginBottom: 16 }}>Select the facilities available on campus:</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
              {["hostel", "labs", "library", "wifi", "sports", "cafeteria", "medical", "transport"].map((fac) => (
                <label key={fac} style={{ display: "flex", alignItems: "center", gap: 8, padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
                  <input 
                    type="checkbox" 
                    checked={formData.facilities[fac as keyof typeof formData.facilities] || false}
                    onChange={(e) => setFormData({ ...formData, facilities: { ...formData.facilities, [fac]: e.target.checked } })}
                  />
                  <span style={{ textTransform: "capitalize" }}>{fac}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {activeTab === "Gallery" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h4>Gallery Images</h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, margin: "12px 0 0" }}>
                {formData.gallery.map((img: any, i: number) => (
                  <div key={i} style={{ borderRadius: 6, overflow: "hidden", border: "1px solid #eee", background: "#f9fafb" }}>
                    <img src={img.imageUrl} alt={img.caption} style={{ width: "100%", height: "120px", objectFit: "cover" }} />
                    <div style={{ padding: 8, fontSize: 12, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{img.caption || "No caption"}</div>
                  </div>
                ))}
              </div>
              {formData.gallery.length === 0 && <p className="muted" style={{ marginTop: 12 }}>No images added.</p>}
            </div>
            <div style={{ padding: 16, background: "#f9fafb", borderRadius: 8 }}>
              <h4>Add New Image</h4>
              <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                <input className="form-input" style={{ flex: 2 }} placeholder="Image URL (https://...)" value={newGallery.imageUrl} onChange={e => setNewGallery({...newGallery, imageUrl: e.target.value})} />
                <input className="form-input" style={{ flex: 1 }} placeholder="Caption" value={newGallery.caption} onChange={e => setNewGallery({...newGallery, caption: e.target.value})} />
                <button type="button" className="btn btn-primary" onClick={handleAddGallery}>Add</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Public Information" && (
          <CollegeInformationEditor draft={information} onChange={(draft) => {
            setInformation(draft);
            setInformationEdited(true);
          }} />
        )}
      </div>

      {saveError && <p className="auth-error" role="alert">{saveError}</p>}
      <div style={{ display: "flex", gap: 12, marginTop: 32, paddingTop: 24, borderTop: "1px solid #ddd", justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-outline" onClick={() => router.back()}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : initialData ? "Update College" : "Create College"}
        </button>
      </div>
    </form>
  );
}
