import "server-only";
import type { Batch, Photo } from "../types";
import { getJson } from "./request";

const SEARCH = "https://images-api.nasa.gov/search";
const RECENT = "https://images-assets.nasa.gov/recent.json";
const PER_PAGE = 100;
/** The search API refuses to page past 10,000 results. */
const MAX_PAGE = 100;
const FIRST_YEAR = 1958;
const MAX_DESCRIPTION = 1_200;
const MAX_ORIGINAL_BYTES = 4_000_000;

type Link = { href?: string; rel?: string; width?: number; height?: number; size?: number };
type Collection = {
  collection?: {
    metadata?: { total_hits?: number };
    items?: Array<{
      data?: Array<{
        nasa_id?: string;
        title?: string;
        date_created?: string;
        description?: string;
        center?: string;
        media_type?: string;
      }>;
      links?: Link[];
    }>;
  };
};

/** Some file names contain raw spaces; others are already escaped. */
function safeUrl(url: string) {
  return url.replace(/^http:/, "https:").replaceAll(" ", "%20");
}

function toPhotos(payload: Collection): Photo[] {
  return (payload.collection?.items ?? []).flatMap(({ data, links = [] }) => {
    const info = data?.[0];
    const thumb = links.find((link) => link.rel === "preview");
    if (!info?.nasa_id || !info.title || info.media_type !== "image" || !thumb?.href) {
      return [];
    }
    const large =
      links.find((link) => link.href?.includes("~large.")) ??
      links.find((link) => link.href?.includes("~medium.")) ??
      // Older scans only have a thumbnail and the original; use it if it's light enough.
      links.find(
        (link) =>
          /~orig\.(jpe?g|png)$/i.test(link.href ?? "") &&
          (link.size ?? Infinity) <= MAX_ORIGINAL_BYTES,
      ) ??
      thumb;
    const description = info.description?.replace(/<[^>]+>/g, "").trim() || null;
    return [
      {
        id: info.nasa_id,
        title: info.title.trim(),
        date: info.date_created?.slice(0, 10) ?? null,
        detail: info.center ?? null,
        description:
          description && description.length > MAX_DESCRIPTION
            ? `${description.slice(0, MAX_DESCRIPTION).trimEnd()}…`
            : description,
        width: thumb.width || 640,
        height: thumb.height || 480,
        thumbUrl: safeUrl(thumb.href),
        largeUrl: safeUrl(large.href ?? thumb.href),
        oversized: false,
        sourceUrl: `https://images.nasa.gov/details/${encodeURIComponent(info.nasa_id)}`,
      },
    ];
  });
}

const newestFirst = (a: Photo, b: Photo) =>
  (b.date ?? "").localeCompare(a.date ?? "") || a.title.localeCompare(b.title);

/** NASA's own "recently added" list: one small request, always current. */
export async function getRecentImages(): Promise<Batch<Photo>> {
  const data = await getJson<Collection>(RECENT, { revalidate: 600 });
  return {
    items: toPhotos(data).sort(newestFirst),
    nextCursor: String(new Date().getUTCFullYear()),
  };
}

function searchPage(params: Record<string, string>, page: number) {
  const query = new URLSearchParams({ media_type: "image", ...params, page: String(page) });
  return getJson<Collection>(`${SEARCH}?${query}`, { revalidate: 1_800 });
}

/**
 * Older images, one request per batch. The API cannot sort, but it lists each
 * year roughly in the order images were added, so reading pages backwards is
 * close to newest-first. Cursor is "year" (start at its last page) or "year:page".
 */
export async function getOlderImages(cursor: string): Promise<Batch<Photo>> {
  const [rawYear, rawPage] = cursor.split(":");
  const thisYear = new Date().getUTCFullYear();
  const year = Math.min(thisYear, Math.max(FIRST_YEAR, Math.trunc(Number(rawYear)) || thisYear));
  const range = { year_start: String(year), year_end: String(year) };

  let page = Math.min(MAX_PAGE, Math.trunc(Number(rawPage)) || 0);
  if (page < 1) {
    const first = await searchPage(range, 1);
    const hits = first.collection?.metadata?.total_hits ?? 0;
    page = Math.min(MAX_PAGE, Math.max(1, Math.ceil(hits / PER_PAGE)));
  }
  const data = await searchPage(range, page);
  return {
    items: toPhotos(data).sort(newestFirst),
    nextCursor:
      page > 1 ? `${year}:${page - 1}` : year > FIRST_YEAR ? String(year - 1) : null,
  };
}

export async function searchImages(query: string, cursor?: string): Promise<Batch<Photo>> {
  const page = Math.min(MAX_PAGE, Math.max(1, Math.trunc(Number(cursor)) || 1));
  const data = await searchPage({ q: query }, page);
  const hits = data.collection?.metadata?.total_hits ?? 0;
  return {
    items: toPhotos(data),
    nextCursor: page < MAX_PAGE && page * PER_PAGE < hits ? String(page + 1) : null,
  };
}

export async function getImage(id: string): Promise<Photo | null> {
  const query = new URLSearchParams({ nasa_id: id, media_type: "image" });
  const data = await getJson<Collection>(`${SEARCH}?${query}`, { revalidate: 86_400 });
  return toPhotos(data)[0] ?? null;
}
