import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { applyApiRateLimit } from "@/lib/rate-limit";

// Calculate formula:
// Overall Rating Weight = 40%
// Placement Rating = 35%
// Facility Rating = 25%
// Score out of 100 based on ratings out of 5

export async function POST(request: Request) {
  const rateLimit = await applyApiRateLimit(request, { key: "admin-api" });
  if (rateLimit) return rateLimit;
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const colleges = await prisma.college.findMany({
      where: { showInRanking: true }
    });

    const updates = colleges.map((college) => {
      // Normalize ratings from 0-5 to 0-100
      const overallNorm = (college.overallRating / 5) * 100;
      const placementNorm = (college.placementRating / 5) * 100;
      const facilityNorm = (college.facilityRating / 5) * 100;

      const score = (overallNorm * 0.40) + (placementNorm * 0.35) + (facilityNorm * 0.25);

      return {
        id: college.id,
        rankingScore: isNaN(score) ? 0 : parseFloat(score.toFixed(2))
      };
    });

    // Sort by score descending
    updates.sort((a, b) => b.rankingScore - a.rankingScore);

    // Update DB with scores and ranks
    for (let i = 0; i < updates.length; i++) {
      await prisma.college.update({
        where: { id: updates[i].id },
        data: {
          rankingScore: updates[i].rankingScore,
          rank: i + 1, // 1-based rank
        }
      });
    }

    return NextResponse.json({ success: true, recalculatedCount: updates.length });
  } catch (error) {
    console.error("Recalculate error:", error);
    return NextResponse.json({ error: "Failed to recalculate rankings" }, { status: 500 });
  }
}
