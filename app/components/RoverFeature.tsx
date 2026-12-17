import Image from "next/image";
import Link from "next/link";
import { formatDate } from "../lib/format";
import type { Photo, RoverName } from "../lib/types";
import { Unavailable } from "./Section";

const NAMES: Record<RoverName, string> = {
  perseverance: "Perseverance",
  curiosity: "Curiosity",
};

export function RoverFeature({ rover, photo }: { rover: RoverName; photo: Photo | null }) {
  if (!photo) return <Unavailable>{NAMES[rover]}&apos;s photos aren&apos;t responding right now.</Unavailable>;
  return (
    <Link className="rover-feature" href={`/mars#${rover}`}>
      <Image
        alt={`Mars, seen by ${NAMES[rover]}'s ${photo.title}`}
        height={photo.height}
        sizes="(max-width: 48rem) 100vw, 38rem"
        src={photo.largeUrl}
        width={photo.width}
      />
      <strong>{NAMES[rover]}</strong>
      <span className="facts">
        {photo.detail ? <span>{photo.detail}</span> : null}
        {photo.date ? <time dateTime={photo.date}>{formatDate(photo.date)}</time> : null}
        <span>{photo.title}</span>
      </span>
    </Link>
  );
}
