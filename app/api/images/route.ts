import type { NextRequest } from "next/server";
import { getImage, getOlderImages, getRecentImages, searchImages } from "../../lib/nasa/images";
import { respond } from "../respond";

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const item = params.get("item");
  const query = params.get("q")?.trim().slice(0, 100);
  const cursor = params.get("cursor") ?? undefined;

  if (item) return respond(() => getImage(item), 86_400);
  if (query) return respond(() => searchImages(query, cursor), 1_800);
  if (cursor) return respond(() => getOlderImages(cursor), 1_800);
  return respond(getRecentImages, 600);
}
