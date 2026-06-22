import { NextResponse } from "next/server";
import { isFieldTooLongError } from "./long-form-content";

export function databaseWriteErrorResponse(error: unknown) {
  if (isFieldTooLongError(error)) {
    return NextResponse.json(
      {
        error: "One of the fields is too long for the database column. The app tried to enable long-form content automatically, but the database user may not have permission to alter tables. Run scripts/enable-long-form-content.sql on the SQL Server database."
      },
      { status: 400 }
    );
  }

  throw error;
}
