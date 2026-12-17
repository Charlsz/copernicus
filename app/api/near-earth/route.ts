import { NextResponse, type NextRequest } from "next/server";
import { getPastApproaches } from "../../lib/nasa/near-earth";
import { respond } from "../respond";

export function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get("cursor") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cursor) || Number.isNaN(Date.parse(cursor))) {
    return NextResponse.json({ error: "cursor must be a date" }, { status: 400 });
  }
  return respond(() => getPastApproaches(cursor), 3_600);
}
