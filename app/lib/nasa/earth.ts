import "server-only";
import type { EarthFrame, NaturalEvent } from "../types";
import { getJson, isoDate, shiftDate } from "./request";

type EpicFrame = {
  identifier: string;
  image: string;
  date: string;
  centroid_coordinates: { lat: number; lon: number };
};

/** The most recent full day of EPIC photographs, in the order they were taken. */
export async function getEarthFrames(): Promise<EarthFrame[]> {
  const frames = await getJson<EpicFrame[]>("https://epic.gsfc.nasa.gov/api/natural", {
    revalidate: 3_600,
  });
  return frames.map((frame) => ({
    id: frame.identifier,
    time: `${frame.date.replace(" ", "T")}Z`,
    latitude: frame.centroid_coordinates.lat,
    longitude: frame.centroid_coordinates.lon,
    imageUrl: `https://epic.gsfc.nasa.gov/archive/natural/${frame.date.slice(0, 10).replaceAll("-", "/")}/jpg/${frame.image}.jpg`,
  }));
}

type EonetPayload = {
  events?: Array<{
    id: string;
    title: string;
    categories?: Array<{ title: string }>;
    sources?: Array<{ url?: string }>;
    geometry?: Array<{
      date: string;
      type: string;
      coordinates: unknown;
      magnitudeValue?: number | null;
      magnitudeUnit?: string | null;
    }>;
  }>;
};

const UNITS: Record<string, string> = { kts: "knots", "NM^2": "square nautical miles" };

/**
 * EONET leaves thousands of long-finished fires marked "open", so only keep
 * events with a position reported in the last `days` days.
 */
export async function getNaturalEvents(days = 14): Promise<NaturalEvent[]> {
  const data = await getJson<EonetPayload>(
    `https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=${days}&limit=200`,
    { revalidate: 1_800 },
  );
  const oldest = shiftDate(isoDate(new Date()), -days);
  return (data.events ?? [])
    .flatMap((event): NaturalEvent[] => {
      const latest = event.geometry
        ?.filter((item) => item.type === "Point")
        .sort((a, b) => a.date.localeCompare(b.date))
        .at(-1);
      if (!latest || latest.date < oldest) return [];
      const [longitude, latitude] = latest.coordinates as [number, number];
      const unit = latest.magnitudeUnit ?? "";
      return [
        {
          id: event.id,
          title: event.title.trim(),
          category: event.categories?.[0]?.title ?? "Other",
          date: latest.date,
          latitude,
          longitude,
          magnitude:
            latest.magnitudeValue == null
              ? null
              : `${latest.magnitudeValue.toLocaleString("en")} ${UNITS[unit] ?? unit}`.trim(),
          url: event.sources?.find((source) => /^https?:/.test(source.url ?? ""))?.url ?? null,
        },
      ];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * The whole planet from the VIIRS instrument on NOAA-20, via GIBS. Polar passes
 * take over a day to arrive, so the newest complete mosaic is two days old.
 */
export function getDailyMap() {
  const date = shiftDate(isoDate(new Date()), -2);
  const params = new URLSearchParams({
    SERVICE: "WMS",
    REQUEST: "GetMap",
    VERSION: "1.3.0",
    LAYERS: "VIIRS_NOAA20_CorrectedReflectance_TrueColor",
    CRS: "EPSG:4326",
    BBOX: "-90,-180,90,180",
    WIDTH: "1920",
    HEIGHT: "960",
    FORMAT: "image/jpeg",
    TIME: date,
  });
  return { date, url: `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?${params}` };
}
