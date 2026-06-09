import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().trim().toLowerCase().email()
});

export async function POST(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "public", limit: 20 });
  if (rateLimit) return rateLimit;

  const payload = await request.json();
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const subscriber = await prisma.newsletterSubscriber.upsert({
    where: { email: parsed.data.email },
    update: { status: "active" },
    create: { email: parsed.data.email }
  });

  return NextResponse.json(subscriber, { status: 201 });
}
