import { NextResponse } from "next/server";

/** Shared by the read-only batch endpoints: CDN-cached, 502 when NASA fails. */
export async function respond<T>(load: () => Promise<T | null>, maxAge: number) {
  try {
    const body = await load();
    if (body == null) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(body, {
      headers: {
        "Cache-Control": `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 10}`,
      },
    });
  } catch (error) {
    console.error("[api]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "NASA did not respond" }, { status: 502 });
  }
}
