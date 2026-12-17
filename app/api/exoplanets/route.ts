import type { NextRequest } from "next/server";
import { getPlanets } from "../../lib/nasa/exoplanets";
import { respond } from "../respond";

export function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get("cursor") ?? undefined;
  return respond(() => getPlanets(cursor), 3_600);
}
