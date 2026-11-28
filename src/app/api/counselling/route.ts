import { NextResponse } from "next/server";
import { z } from "zod";
import { callbackWindows, counsellingCourses } from "@/lib/counselling-options";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";

const requestSchema = z.object({
  requestId: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100),
  mobile: z.string().trim().max(24).transform((value) => value.replace(/[ ()-]/g, "").replace(/^\+91|^0(?=\d{10}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/)),
  course: z.enum(counsellingCourses),
  callback: z.enum(callbackWindows),
  city: z.string().trim().max(100).optional(),
  message: z.string().trim().max(500).optional(),
  consent: z.literal(true)
});

export async function POST(request: Request) {
  const limited = await applyApiRateLimit(request, { key: "counselling", limit: 8 });
  if (limited) return limited;

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Check your details and enter a valid 10-digit Indian mobile number." }, { status: 400 });
  }

  const { requestId, name, mobile, course, callback, city, message } = parsed.data;
  await prisma.counsellingRequest.createMany({
    data: { id: requestId, name, mobile, course, callback, city: city || null, message: message || null },
    skipDuplicates: true
  });
  return NextResponse.json({ received: true }, { status: 201 });
}
