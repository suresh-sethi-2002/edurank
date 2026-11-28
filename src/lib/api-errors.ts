import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

export function databaseWriteErrorResponse(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2000") {
    return NextResponse.json(
      {
        error: "One of the fields is too long for the database column."
      },
      { status: 400 }
    );
  }

  throw error;
}
