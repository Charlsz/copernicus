import Image from "next/image";
import { formatCoordinates, formatDate } from "../lib/format";
import type { NaturalEvent } from "../lib/types";

const SHAPES: Record<string, string> = {
  Wildfires: "dot",
  "Severe Storms": "ring",
  Volcanoes: "triangle",
};

function Marker({ category }: { category: string }) {
  return <span aria-hidden="true" className={`marker marker-${SHAPES[category] ?? "square"}`} />;
}

export function groupEvents(events: NaturalEvent[]) {
  const groups = new Map<string, NaturalEvent[]>();
  for (const event of events) {
    groups.set(event.category, [...(groups.get(event.category) ?? []), event]);
  }
  // Fires outnumber everything else, so the rarer kinds come first.
  return [...groups].sort((a, b) => a[1].length - b[1].length);
}

/** Front-page summary: how many of each kind, and the latest one. */
export function EventSummary({ events }: { events: NaturalEvent[] }) {
  return (
    <ul className="event-summary">
      {groupEvents(events).map(([category, group]) => (
        <li key={category}>
          <strong>{group.length}</strong>
          <span>
            {category}
            <small>Latest: {group[0].title}</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function EventMap({ events, map }: { events: NaturalEvent[]; map: { date: string; url: string } }) {
  return (
    <figure className="event-map">
      <div className="event-map-plate">
        <Image
          alt={`Satellite mosaic of the whole Earth on ${formatDate(map.date, "long")}`}
          height={960}
          sizes="(max-width: 48rem) 100vw, 76rem"
          src={map.url}
          width={1920}
        />
        {events.map((event) => (
          <span
            className="event-pin"
            key={event.id}
            style={{
              left: `${((event.longitude + 180) / 360) * 100}%`,
              top: `${((90 - event.latitude) / 180) * 100}%`,
            }}
            title={event.title}
          >
            <Marker category={event.category} />
          </span>
        ))}
      </div>
      <figcaption>
        Seen by the NOAA-20 satellite on {formatDate(map.date, "long")}. The dark areas are places
        in polar night.
      </figcaption>
    </figure>
  );
}

export function EventList({ events }: { events: NaturalEvent[] }) {
  return (
    <div className="event-groups">
      {groupEvents(events).map(([category, group]) => (
        <section key={category}>
          <h3>
            <Marker category={category} />
            {category}
            <span>{group.length}</span>
          </h3>
          <ul>
            {group.map((event) => (
              <li key={event.id}>
                {event.url ? <a href={event.url}>{event.title}</a> : event.title}
                <p className="facts">
                  <time dateTime={event.date}>{formatDate(event.date, "day")}</time>
                  <span>{formatCoordinates(event.latitude, event.longitude)}</span>
                  {event.magnitude ? <span>{event.magnitude}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
