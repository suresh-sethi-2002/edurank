import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";
import { collegeSchema, withSlug } from "@/lib/validators";

function normalizeFacilities(facilities: any) {
  return {
    hostel: Boolean(facilities.hostel),
    labs: Boolean(facilities.labs),
    library: Boolean(facilities.library),
    wifi: Boolean(facilities.wifi),
    sports: Boolean(facilities.sports),
    cafeteria: Boolean(facilities.cafeteria),
    medical: Boolean(facilities.medical),
    transport: Boolean(facilities.transport)
  };
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const { id } = await params;
  const payload = await request.json();
  const parsed = collegeSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  
  const { courses, placements, facilities, gallery } = payload;
  const { faqs, ...collegeData } = parsed.data;

  // We do simple cascading replacements for demo purposes
  const college = await prisma.college.update({
    where: { id },
    data: {
      ...withSlug(collegeData),
      ...(faqs ? { faqs: { deleteMany: {}, create: faqs } } : {}),
      
      ...(courses ? {
        courses: { deleteMany: {}, create: courses.map((c: any) => ({ name: c.name, duration: c.duration, fees: c.fees, eligibility: c.eligibility, seats: c.seats })) }
      } : {}),
      
      ...(placements ? {
        placements: { deleteMany: {}, create: placements.map((p: any) => ({ year: p.year, averagePackage: p.averagePackage, highestPackage: p.highestPackage, placementRate: p.placementRate, topRecruiters: p.topRecruiters })) }
      } : {}),
      
      ...(gallery ? {
        gallery: { deleteMany: {}, create: gallery.map((g: any) => ({ imageUrl: g.imageUrl, caption: g.caption })) }
      } : {}),
      
      ...(facilities ? {
        facilities: { deleteMany: {}, create: [ normalizeFacilities(facilities) ] }
      } : {})
    }
  });
  
  return NextResponse.json(college);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  const { id } = await params;
  await prisma.college.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
