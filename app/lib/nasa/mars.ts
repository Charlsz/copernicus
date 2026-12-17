import "server-only";
import type { Batch, Photo, RoverName } from "../types";
import { getJson, toNumber } from "./request";

const PER_PAGE = 60;

type PerseverancePayload = {
  images?: Array<{
    imageid: string;
    sol: number;
    sample_type?: string;
    date_taken_utc?: string;
    link?: string;
    title?: string;
    extended?: { dimension?: string };
    camera?: { instrument?: string };
    image_files?: { small?: string; medium?: string; large?: string };
  }>;
};

type CuriosityPayload = {
  more?: boolean;
  items?: Array<{
    id: number;
    sol: number;
    title?: string;
    date_taken?: string;
    https_url?: string;
    is_thumbnail?: boolean;
    subframe_rect?: string | null;
    extended?: { sample_type?: string };
  }>;
};

/** Last two numbers of "(1280,352)" or "(1,1,1024,1024)": width, then height. */
function size(value: string | null | undefined, fallback: [number, number]) {
  const [width, height] = (value?.match(/\d+/g) ?? []).map(Number).slice(-2);
  return width && height ? [width, height] : fallback;
}

/** "Mars Perseverance Sol 2070: Left Navigation Camera (N …)" to the camera name. */
function cameraName(title = "") {
  return title.split(":")[1]?.replace(/\(.*$/, "").trim() || "Rover camera";
}

async function getPerseverance(page: number): Promise<Batch<Photo>> {
  const { images = [] } = await getJson<PerseverancePayload>(
    `https://mars.nasa.gov/rss/api/?feed=raw_images&category=mars2020&feedtype=json&num=${PER_PAGE}&page=${page}&order=sol+desc`,
    { revalidate: 900 },
  );
  const items = images.flatMap((image): Photo[] => {
    const files = image.image_files;
    if (image.sample_type !== "Full" || !files?.small) return [];
    const [width, height] = size(image.extended?.dimension, [1280, 960]);
    return [
      {
        id: image.imageid,
        title: cameraName(image.title),
        date: image.date_taken_utc?.slice(0, 10) ?? null,
        detail: `Sol ${image.sol}`,
        description: null,
        width,
        height,
        thumbUrl: files.medium ?? files.small,
        largeUrl: files.large ?? files.medium ?? files.small,
        oversized: false,
        sourceUrl: image.link ?? "https://mars.nasa.gov/mars2020/multimedia/raw-images/",
      },
    ];
  });
  return { items, nextCursor: images.length === PER_PAGE ? String(page + 1) : null };
}

async function getCuriosity(page: number): Promise<Batch<Photo>> {
  // About half of this feed is thumbnails, so ask for twice as many.
  const { items: images = [], more } = await getJson<CuriosityPayload>(
    `https://mars.nasa.gov/api/v1/raw_image_items/?order=sol+desc,instrument_sort+asc,sample_type_sort+asc,date_taken+desc&per_page=${PER_PAGE * 2}&page=${page}&condition_1=msl:mission`,
    { revalidate: 900 },
  );
  const items = images.flatMap((image): Photo[] => {
    if (image.is_thumbnail || image.extended?.sample_type !== "full" || !image.https_url) {
      return [];
    }
    const [width, height] = size(image.subframe_rect, [1024, 1024]);
    return [
      {
        id: String(image.id),
        title: cameraName(image.title),
        date: image.date_taken?.slice(0, 10) ?? null,
        detail: `Sol ${image.sol}`,
        description: null,
        width,
        height,
        thumbUrl: image.https_url,
        largeUrl: image.https_url,
        oversized: true,
        sourceUrl: `https://mars.nasa.gov/raw_images/${image.id}`,
      },
    ];
  });
  return { items, nextCursor: more ? String(page + 1) : null };
}

/**
 * The best recent frame for the front page. Rovers also photograph the Sun and
 * test targets through dark filters; a near-black JPEG compresses to almost
 * nothing, so the heaviest file per pixel is reliably a real view of Mars.
 */
export async function getRoverHighlight(rover: RoverName): Promise<Photo | null> {
  const { items } = await getRoverPhotos(rover);
  const perCamera = new Map<string, number>();
  const candidates = items
    .filter((photo) => {
      const ratio = photo.width / photo.height;
      const seen = perCamera.get(photo.title) ?? 0;
      perCamera.set(photo.title, seen + 1);
      return seen < 3 && ratio >= 0.9 && ratio < 2 && /mast|navigation|hazard/i.test(photo.title);
    })
    .slice(0, 12);

  const weighed = await Promise.all(
    candidates.map(async (photo) => {
      const response = await fetch(photo.thumbUrl, {
        method: "HEAD",
        signal: AbortSignal.timeout(5_000),
      }).catch(() => null);
      return { photo, bytes: Number(response?.headers.get("content-length")) || 0 };
    }),
  );
  weighed.sort((a, b) => b.bytes - a.bytes);
  return weighed[0]?.photo ?? items[0] ?? null;
}

/** Newest first. Cursor is a page number. */
export function getRoverPhotos(rover: RoverName, cursor?: string): Promise<Batch<Photo>> {
  const page = Math.max(0, Math.trunc(toNumber(cursor) ?? 0));
  return rover === "perseverance" ? getPerseverance(page) : getCuriosity(page);
}
