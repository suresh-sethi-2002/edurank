import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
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

export async function GET() {
  const colleges = await prisma.college.findMany({ orderBy: [{ rank: "asc" }] });
  return NextResponse.json(colleges);
}

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = collegeSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { courses, placements, facilities, gallery } = payload;
  
  const college = await prisma.college.create({ 
    data: {
      ...withSlug(parsed.data),
      ...(courses?.length ? {
        courses: { create: courses.map((c: any) => ({ name: c.name, duration: c.duration, fees: c.fees, eligibility: c.eligibility, seats: c.seats })) }
      } : {}),
      ...(placements?.length ? {
        placements: { create: placements.map((p: any) => ({ year: p.year, averagePackage: p.averagePackage, highestPackage: p.highestPackage, placementRate: p.placementRate, topRecruiters: p.topRecruiters })) }
      } : {}),
      ...(gallery?.length ? {
        gallery: { create: gallery.map((g: any) => ({ imageUrl: g.imageUrl, caption: g.caption })) }
      } : {}),
      ...(facilities ? {
        facilities: { create: [ normalizeFacilities(facilities) ] }
      } : {})
    }
  });

  return NextResponse.json(college, { status: 201 });
}
