import { NextResponse, type NextRequest } from "next/server";
import { getApod, isApodDate } from "../../lib/nasa/apod";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  if (!isApodDate(date)) {
    return NextResponse.json({ error: "date is required" }, { status: 400 });
  }
  try {
    const apod = await getApod(date);
    if (!apod?.downloadUrl) {
      return NextResponse.json({ error: "This day has no image to download." }, { status: 404 });
    }
    const image = await fetch(apod.downloadUrl, { signal: AbortSignal.timeout(30_000) });
    if (!image.ok || !image.body) throw new Error(`Image returned HTTP ${image.status}`);
    const type = image.headers.get("content-type") ?? "image/jpeg";
    const extension = type.includes("png") ? "png" : type.includes("gif") ? "gif" : "jpg";
    return new NextResponse(image.body, {
      headers: {
        "Content-Disposition": `attachment; filename="apod-${apod.date}.${extension}"`,
        "Content-Type": type,
      },
    });
  } catch (error) {
    console.error("[apod-download]", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "The image could not be downloaded." }, { status: 502 });
  }
}
