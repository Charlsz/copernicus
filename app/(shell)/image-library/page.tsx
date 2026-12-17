import type { Metadata } from "next";
import { ImageLibrary } from "../../components/ImageLibrary";
import { PageHeader } from "../../components/PageHeader";
import { getRecentImages } from "../../lib/nasa/images";
import { isoDate, settle } from "../../lib/nasa/request";

export const revalidate = 600;
export const metadata: Metadata = { title: "Image Library" };

export default async function ImageLibraryPage() {
  const recent = await settle("Images", getRecentImages());
  return (
    <>
      <PageHeader title="Image Library">
        NASA&apos;s public photographs back to 1958, newest first.
      </PageHeader>
      {/* If the newest list fails, the gallery starts from this year's archive instead. */}
      <ImageLibrary initial={recent ?? { items: [], nextCursor: isoDate(new Date()).slice(0, 4) }} />
    </>
  );
}
