import { CollegeForm } from "@/components/admin/CollegeForm";

export default function NewCollegePage() {
  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Admin</span>
          <h1>Add New College</h1>
          <p>Create a new college listing in the system.</p>
        </div>
      </div>
      
      <div className="form-card" style={{ marginTop: 24 }}>
        <CollegeForm />
      </div>
    </div>
  );
}
