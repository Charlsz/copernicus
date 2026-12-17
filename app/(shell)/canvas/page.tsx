import type { Metadata } from "next";
import { PageHeader } from "../../components/PageHeader";
import { Unavailable } from "../../components/Section";

export const metadata: Metadata = { title: "Canvas", robots: { index: false } };

export default function CanvasPage() {
  return (
    <>
      <PageHeader title="Canvas" />
      <Unavailable>A place to compose with NASA pictures. It isn&apos;t ready yet.</Unavailable>
    </>
  );
}
