import "server-only";
import type { Apod } from "../types";
import { getJson, NASA_API_KEY, settle, shiftDate } from "./request";

export const APOD_FIRST_DATE = "1995-06-16";

/** In late 2026 APOD moved to NASA Science, whose WordPress API needs no key. */
const ENDPOINT = "https://science.nasa.gov/wp-json/wp/v2/image-article";
const APOD_CATEGORY = "22766";

type Post = {
  date: string;
  link: string;
  title: { rendered: string };
  content: { rendered: string };
};

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
};

function decode(value: string) {
  return value.replace(/&(#x?[\da-f]+|\w+);/gi, (match, code: string) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? match;
    const hex = code[1].toLowerCase() === "x";
    const point = parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match;
  });
}

function toText(html: string) {
  return decode(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?)])/g, "$1")
    .replace(/\(\s+/g, "(")
    .trim();
}

function attribute(tag: string | undefined, name: string) {
  const value = tag?.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1];
  return value ? decode(value) : null;
}

function parsePost(post: Post): Apod {
  const html = post.content.rendered;
  const hero = html.slice(Math.max(0, html.indexOf("media-detail-hero__media")));
  const titleAt = hero.indexOf("<h1");
  const media = titleAt > 0 ? hero.slice(0, titleAt) : hero;

  const embed = attribute(media.match(/<iframe[^>]*>/i)?.[0], "src");
  const file = media.match(/https:\/\/[^"'\s<>]+?\.(?:mp4|webm)(?=["'?\s&])/i)?.[0] ?? null;
  const videoUrl = file ?? (embed?.startsWith("https://") ? embed : null);

  const imageTag = media.match(/<img[^>]*>/i)?.[0];
  const imageUrl = attribute(imageTag, "src")?.split("?")[0] ?? null;
  const original = media.match(/href="(https:\/\/assets\.science\.nasa\.gov\/[^"]+)"/i)?.[1];

  const explanation =
    hero.match(/media-detail-hero__description[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "";
  const credit = hero.match(/>\s*(?:Image\s+)?Credit[^<]*<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/i)?.[1];

  const apod: Apod = {
    // "APOD: 2026 December 16 – LBN 777: the Baby Eagle Nebula"
    title: toText(post.title.rendered).replace(/^APOD:\s*\d{4}\s+\w+\s+\d+\s*[–-]\s*/i, ""),
    date: post.date.slice(0, 10),
    explanation: toText(
      explanation
        .replace(/^\s*<strong>\s*Explanation:?\s*<\/strong>:?/i, "")
        // Drop the "Tomorrow's picture" and "Watch" lines that follow the text.
        .replace(/(?:<br\s*\/?>\s*){2}[\s\S]*$/i, ""),
    ),
    credit: credit ? toText(credit).replace(/^(?:Image\s+)?Credit:\s*/i, "") : null,
    image: imageUrl
      ? {
          url: imageUrl,
          alt: attribute(imageTag, "alt"),
          width: Number(attribute(imageTag, "width")) || 1600,
          height: Number(attribute(imageTag, "height")) || 1000,
        }
      : null,
    videoUrl,
    downloadUrl: videoUrl ? null : (original ?? imageUrl),
    pageUrl: post.link,
  };
  if (!apod.title || !apod.explanation) throw new Error("APOD post could not be read");
  return apod;
}

async function fromNasaScience(date?: string): Promise<Apod> {
  const params = new URLSearchParams({
    categories: APOD_CATEGORY,
    per_page: "1",
    _fields: "date,link,title,content",
  });
  if (date) {
    // "after" is exclusive and older entries are stamped exactly midnight.
    params.set("after", `${shiftDate(date, -1)}T23:59:59`);
    params.set("before", `${date}T23:59:59`);
  }
  const [post] = await getJson<Post[]>(`${ENDPOINT}?${params}`, {
    revalidate: date ? 86_400 : 900,
  });
  if (!post) throw new Error(`No APOD entry for ${date ?? "today"}`);
  return parsePost(post);
}

/** The original api.nasa.gov endpoint, kept as a fallback. */
async function fromNasaApi(date?: string): Promise<Apod> {
  const params = new URLSearchParams({ api_key: NASA_API_KEY });
  if (date) params.set("date", date);
  const data = await getJson<{
    title?: string;
    date?: string;
    explanation?: string;
    url?: string;
    hdurl?: string;
    media_type?: string;
    copyright?: string;
  }>(`https://api.nasa.gov/planetary/apod?${params}`, { revalidate: 900, timeoutMs: 6_000 });
  if (!data.title || !data.date) throw new Error("APOD payload incomplete");

  const isImage = data.media_type === "image" && Boolean(data.url);
  return {
    title: data.title,
    date: data.date,
    explanation: data.explanation ?? "",
    credit: data.copyright?.replace(/\s+/g, " ").trim() || null,
    image: isImage ? { url: data.url!, alt: null, width: 1600, height: 1000 } : null,
    videoUrl: data.media_type === "video" ? (data.url ?? null) : null,
    downloadUrl: isImage ? (data.hdurl ?? data.url!) : null,
    pageUrl: "https://science.nasa.gov/apod/",
  };
}

export async function getApod(date?: string): Promise<Apod | null> {
  return (
    (await settle("APOD", fromNasaScience(date))) ??
    (await settle("APOD fallback", fromNasaApi(date)))
  );
}

/** New entries appear at midnight in Washington, hours after the UTC date changes. */
export function latestApodDate() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
}

export function isApodDate(value: string | undefined | null): value is string {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value ?? "") &&
    !Number.isNaN(Date.parse(value!)) &&
    value! >= APOD_FIRST_DATE &&
    value! <= latestApodDate()
  );
}
