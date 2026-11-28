import { CollegeForm } from "@/components/admin/CollegeForm";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

export default async function EditCollegePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const college = await prisma.college.findUnique({
    where: { id },
    include: {
      courses: true,
      faqs: true,
      placements: true,
      facilities: true,
      gallery: true
    }
  });

  if (!college) {
    return notFound();
  }

  return (
    <div>
      <div className="section-heading">
        <div>
          <span className="tag">Admin</span>
          <h1>Edit College</h1>
          <p>Update college details and rankings.</p>
        </div>
      </div>
      
      <div className="form-card" style={{ marginTop: 24 }}>
        <CollegeForm initialData={college} />
      </div>
    </div>
  );
}
