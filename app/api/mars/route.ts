import { NextResponse, type NextRequest } from "next/server";
import { getRoverPhotos } from "../../lib/nasa/mars";
import { respond } from "../respond";

export function GET(request: NextRequest) {
  const rover = request.nextUrl.searchParams.get("rover");
  const cursor = request.nextUrl.searchParams.get("cursor") ?? undefined;
  if (rover !== "perseverance" && rover !== "curiosity") {
    return NextResponse.json({ error: "Unknown rover" }, { status: 400 });
  }
  return respond(() => getRoverPhotos(rover, cursor), 900);
}
