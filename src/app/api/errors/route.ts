import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  message: z.string().max(500),
  source: z.string().max(120).optional(),
  stack: z.string().max(3000).optional(),
  path: z.string().max(300).optional()
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  console.error("[client-error]", {
    ...parsed.data,
    reportedAt: new Date().toISOString()
  });

  return NextResponse.json({ ok: true });
}
