import { PageHeader } from "../../components/PageHeader";

export default function Loading() {
  return (
    <>
      <PageHeader title="Astronomy picture of the day" />
      <div aria-busy="true" className="apod-skeleton" role="status">
        <span className="sr-only">Loading the picture</span>
      </div>
    </>
  );
}
