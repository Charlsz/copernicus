export type Batch<T> = { items: T[]; nextCursor: string | null };

export type Apod = {
  title: string;
  date: string;
  explanation: string;
  credit: string | null;
  image: { url: string; alt: string | null; width: number; height: number } | null;
  videoUrl: string | null;
  downloadUrl: string | null;
  pageUrl: string;
};

export type Approach = {
  id: string;
  name: string;
  /** ISO timestamp, UTC. */
  time: string;
  lunarDistances: number;
  distanceKm: number;
  velocityKms: number | null;
  diameterMinM: number | null;
  diameterMaxM: number | null;
  /** Null when the hazard list could not be checked. */
  hazardous: boolean | null;
  url: string;
};

export type Fireball = {
  time: string;
  energyKt: number | null;
  latitude: number | null;
  longitude: number | null;
  altitudeKm: number | null;
};

export type Planet = {
  name: string;
  host: string;
  listed: string | null;
  method: string | null;
  paperUrl: string | null;
  paperLabel: string | null;
  radiusEarth: number | null;
  massEarth: number | null;
  temperatureK: number | null;
  lightYears: number | null;
  periodDays: number | null;
};

export type EarthFrame = {
  id: string;
  /** ISO timestamp, UTC. */
  time: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
};

export type NaturalEvent = {
  id: string;
  title: string;
  category: string;
  date: string;
  latitude: number;
  longitude: number;
  magnitude: string | null;
  url: string | null;
};

/** A photograph in any of the galleries (image library, Mars rovers). */
export type Photo = {
  id: string;
  title: string;
  date: string | null;
  detail: string | null;
  description: string | null;
  width: number;
  height: number;
  thumbUrl: string;
  largeUrl: string;
  /** True when the feed has no small version, so the thumbnail must be resized here. */
  oversized: boolean;
  sourceUrl: string;
};

export type RoverName = "perseverance" | "curiosity";
