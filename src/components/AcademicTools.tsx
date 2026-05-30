"use client";

import { useMemo, useState } from "react";
import type { AcademicTool } from "@prisma/client";

const gradePoints: Record<string, number> = {
  "O(10)": 10,
  "E(9)": 9,
  "A(8)": 8,
  "B(7)": 7,
  "C(6)": 6,
  "D(5)": 5,
  "F(0)": 0
};

type Subject = {
  name: string;
  credits: string;
  grade: string;
};

export function AcademicTools({ tools }: { tools: AcademicTool[] }) {
  const [active, setActive] = useState(tools[0]?.key ?? "cgpa");
  const [subjects, setSubjects] = useState<Subject[]>([{ name: "", credits: "", grade: "O(10)" }]);
  const [cgpa, setCgpa] = useState<number | null>(null);
  const [cgpaInput, setCgpaInput] = useState("");
  const [dob, setDob] = useState("");
  const [resume, setResume] = useState({
    name: "Rahul Kumar Panda",
    email: "rahul@example.com",
    phone: "+91 9999999999",
    college: "KIIT University, Bhubaneswar",
    skills: "Python, Java, SQL, React",
    objective: "Motivated engineering student seeking an entry-level software role."
  });

  const age = useMemo(() => {
    if (!dob) return null;
    const birth = new Date(dob);
    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    if (months < 0 || (months === 0 && now.getDate() < birth.getDate())) {
      years -= 1;
      months += 12;
    }
    return { years, months };
  }, [dob]);

  function calculateCgpa() {
    let points = 0;
    let credits = 0;
    for (const subject of subjects) {
      const credit = Number(subject.credits);
      if (Number.isFinite(credit) && credit > 0) {
        points += credit * (gradePoints[subject.grade] ?? 0);
        credits += credit;
      }
    }
    setCgpa(credits > 0 ? Number((points / credits).toFixed(2)) : null);
  }

  const selectedTool = tools.find((tool) => tool.key === active);

  return (
    <div className="split">
      <aside className="admin-panel" style={{ padding: 14 }}>
        {tools.map((tool) => (
          <button
            className={`filter ${active === tool.key ? "active" : ""}`}
            key={tool.id}
            onClick={() => setActive(tool.key)}
            style={{ display: "block", marginBottom: 8, textAlign: "left", width: "100%" }}
            type="button"
          >
            {tool.name}
          </button>
        ))}
      </aside>
      <section className="card" style={{ padding: 24 }}>
        <span className="tag">{selectedTool?.category ?? "Tool"}</span>
        <h2 style={{ marginTop: 10 }}>{selectedTool?.name ?? "Academic Tool"}</h2>
        <p className="muted" style={{ marginTop: 6 }}>{selectedTool?.description}</p>

        {(active === "cgpa" || active === "sgpa") ? (
          <div style={{ display: "grid", gap: 12, marginTop: 24 }}>
            {subjects.map((subject, index) => (
              <div className="form-grid" key={index}>
                <input
                  className="form-input"
                  placeholder="Subject"
                  value={subject.name}
                  onChange={(event) => {
                    const next = [...subjects];
                    next[index] = { ...subject, name: event.target.value };
                    setSubjects(next);
                  }}
                />
                <input
                  className="form-input"
                  placeholder="Credits"
                  type="number"
                  value={subject.credits}
                  onChange={(event) => {
                    const next = [...subjects];
                    next[index] = { ...subject, credits: event.target.value };
                    setSubjects(next);
                  }}
                />
                <select
                  className="form-select"
                  value={subject.grade}
                  onChange={(event) => {
                    const next = [...subjects];
                    next[index] = { ...subject, grade: event.target.value };
                    setSubjects(next);
                  }}
                >
                  {Object.keys(gradePoints).map((grade) => <option key={grade}>{grade}</option>)}
                </select>
              </div>
            ))}
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-outline" type="button" onClick={() => setSubjects([...subjects, { name: "", credits: "", grade: "O(10)" }])}>
                Add Subject
              </button>
              <button className="btn btn-primary" type="button" onClick={calculateCgpa}>
                Calculate
              </button>
            </div>
            {cgpa !== null ? <div className="college-hero" style={{ textAlign: "center" }}><span className="hero-stat"><span className="num">{cgpa}</span><span className="lbl">Calculated {active.toUpperCase()}</span></span></div> : null}
          </div>
        ) : null}

        {active === "percentage" ? (
          <div style={{ marginTop: 24 }}>
            <input className="form-input" type="number" min="0" max="10" step="0.01" placeholder="Enter CGPA out of 10" value={cgpaInput} onChange={(event) => setCgpaInput(event.target.value)} />
            {cgpaInput ? <div className="college-hero" style={{ marginTop: 16, textAlign: "center" }}><span className="hero-stat"><span className="num">{(Number(cgpaInput) * 9.5).toFixed(1)}%</span><span className="lbl">Approximate percentage</span></span></div> : null}
          </div>
        ) : null}

        {active === "age" ? (
          <div style={{ marginTop: 24 }}>
            <input className="form-input" type="date" value={dob} onChange={(event) => setDob(event.target.value)} />
            {age ? <div className="college-hero" style={{ marginTop: 16, textAlign: "center" }}><span className="hero-stat"><span className="num">{age.years}</span><span className="lbl">{age.years} years, {age.months} months</span></span></div> : null}
          </div>
        ) : null}

        {active === "resume" ? (
          <div className="grid-2" style={{ marginTop: 24 }}>
            <div style={{ display: "grid", gap: 10 }}>
              {Object.entries(resume).map(([key, value]) => (
                <input
                  className="form-input"
                  key={key}
                  value={value}
                  placeholder={key}
                  onChange={(event) => setResume({ ...resume, [key]: event.target.value })}
                />
              ))}
            </div>
            <div className="card" style={{ padding: 22, fontFamily: "Georgia, serif" }}>
              <h2 style={{ textAlign: "center" }}>{resume.name}</h2>
              <p className="muted" style={{ textAlign: "center" }}>{resume.email} - {resume.phone}</p>
              <hr />
              <h3 style={{ fontSize: 14 }}>Objective</h3>
              <p>{resume.objective}</p>
              <h3 style={{ fontSize: 14, marginTop: 12 }}>Education</h3>
              <p>{resume.college}</p>
              <h3 style={{ fontSize: 14, marginTop: 12 }}>Skills</h3>
              <p>{resume.skills}</p>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
