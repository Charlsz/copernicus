export function LoadMore({
  label,
  hasMore,
  status,
  onLoad,
}: {
  label: string;
  hasMore: boolean;
  status: "idle" | "loading" | "failed";
  onLoad: () => void;
}) {
  if (!hasMore) return <p className="load-more-row">That&apos;s everything in this archive.</p>;
  return (
    <div className="load-more-row">
      {status === "failed" ? <p role="alert">NASA didn&apos;t respond. Try loading again.</p> : null}
      <button
        className="button"
        disabled={status === "loading"}
        onClick={onLoad}
        type="button"
      >
        {status === "loading" ? "Loading…" : label}
      </button>
    </div>
  );
}
