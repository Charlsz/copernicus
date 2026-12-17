import type { Metadata } from "next";
import { EarthViewer } from "../../components/EarthViewer";
import { EventList, EventMap } from "../../components/Events";
import { PageHeader } from "../../components/PageHeader";
import { Section, Unavailable } from "../../components/Section";
import { getDailyMap, getEarthFrames, getNaturalEvents } from "../../lib/nasa/earth";
import { settle } from "../../lib/nasa/request";

export const revalidate = 600;
export const metadata: Metadata = { title: "Earth" };

export default async function EarthPage() {
  const [frames, events] = await Promise.all([
    settle("EPIC", getEarthFrames()),
    settle("EONET", getNaturalEvents()),
  ]);
  return (
    <>
      <PageHeader title="Earth">
        The latest full day of photographs from a camera 1.5 million km away, between Earth and the
        Sun.
      </PageHeader>
      <div className="earth-band earth-band-solo">
        {frames?.length ? (
          <EarthViewer frames={frames} priority />
        ) : (
          <Unavailable>The Earth camera isn&apos;t responding. Check back in a few minutes.</Unavailable>
        )}
      </div>
      <Section
        note="Storms, fires, volcanoes and sea ice that NASA has tracked in the past two weeks."
        title="Active natural events"
      >
        {events ? (
          <>
            <EventMap events={events} map={getDailyMap()} />
            <EventList events={events} />
          </>
        ) : (
          <Unavailable>The event tracker isn&apos;t responding. Check back in a few minutes.</Unavailable>
        )}
      </Section>
    </>
  );
}
