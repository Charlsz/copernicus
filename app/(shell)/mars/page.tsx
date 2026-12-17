import type { Metadata } from "next";
import { PagedGallery } from "../../components/Gallery";
import { PageHeader } from "../../components/PageHeader";
import { Section, Unavailable } from "../../components/Section";
import { getRoverPhotos } from "../../lib/nasa/mars";
import { settle } from "../../lib/nasa/request";
import type { RoverName } from "../../lib/types";

export const revalidate = 600;
export const metadata: Metadata = { title: "Mars" };

const ROVERS: Array<{ id: RoverName; name: string; note: string }> = [
  { id: "perseverance", name: "Perseverance", note: "Exploring Jezero Crater since February 2021." },
  { id: "curiosity", name: "Curiosity", note: "Climbing Mount Sharp in Gale Crater since August 2012." },
];

export default async function MarsPage() {
  const batches = await Promise.all(
    ROVERS.map(({ id, name }) => settle(name, getRoverPhotos(id))),
  );
  return (
    <>
      <PageHeader title="Mars">
        Unprocessed photographs, newest first. A sol is one Martian day, about 40 minutes longer
        than ours.
      </PageHeader>
      {ROVERS.map(({ id, name, note }, index) => (
        <div id={id} key={id}>
          <Section note={note} title={name}>
            {batches[index] ? (
              <PagedGallery
                eager={index === 0 ? 6 : 0}
                endpoint={`/api/mars?rover=${id}`}
                initial={batches[index]}
                moreLabel={`Show older photos from ${name}`}
              />
            ) : (
              <Unavailable>{name}&apos;s photos aren&apos;t responding. Check back in a few minutes.</Unavailable>
            )}
          </Section>
        </div>
      ))}
    </>
  );
}
