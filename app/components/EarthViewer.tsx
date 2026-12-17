"use client";

import Image from "next/image";
import { useState } from "react";
import { formatCoordinates, formatDate } from "../lib/format";
import type { EarthFrame } from "../lib/types";

/** One day of Earth turning. Only the newest frame loads until someone reaches for the slider. */
export function EarthViewer({ frames, priority = false }: { frames: EarthFrame[]; priority?: boolean }) {
  const [index, setIndex] = useState(frames.length - 1);
  const [armed, setArmed] = useState(false);
  const frame = frames[index];
  const position = formatCoordinates(frame.latitude, frame.longitude);

  return (
    <figure className="earth-viewer">
      <div className="earth-disc">
        {frames.map((item, itemIndex) =>
          armed || itemIndex === index ? (
            <Image
              alt={itemIndex === index ? `The sunlit side of Earth, centred on ${position}` : ""}
              aria-hidden={itemIndex !== index}
              data-active={itemIndex === index}
              height={1080}
              key={item.id}
              loading={priority || armed ? "eager" : "lazy"}
              sizes="(max-width: 48rem) 100vw, 40rem"
              src={item.imageUrl}
              width={1080}
            />
          ) : null,
        )}
      </div>
      <figcaption>
        <label>
          <span>Turn the Earth</span>
          <input
            aria-valuetext={`${formatDate(frame.time, "time")} UTC, centred on ${position}`}
            max={frames.length - 1}
            min={0}
            onChange={(event) => setIndex(Number(event.target.value))}
            onFocus={() => setArmed(true)}
            onPointerEnter={() => setArmed(true)}
            step={1}
            type="range"
            value={index}
          />
        </label>
        <p>
          <time dateTime={frame.time}>
            {formatDate(frame.time)}, {formatDate(frame.time, "time")} UTC
          </time>
          <span>Centred on {position}</span>
        </p>
      </figcaption>
    </figure>
  );
}
