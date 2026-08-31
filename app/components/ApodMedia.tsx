import Link from "next/link";

function isDirectVideoFile(url: string) {
  return /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url);
}

export function ApodMedia({
  url,
  title,
  mediaType,
  linkHref,
}: {
  url: string;
  title: string;
  mediaType: "image" | "video" | "other";
  linkHref?: string;
}) {
  if (mediaType === "image") {
    const image = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={url} alt={title} />
    );
    return linkHref ? (
      <Link className="plate-link" href={linkHref}>
        {image}
      </Link>
    ) : (
      image
    );
  }

  if (mediaType === "video") {
    if (isDirectVideoFile(url)) {
      return (
        <video
          aria-label={title}
          className="apod-video"
          controls
          playsInline
          preload="metadata"
          src={url}
        />
      );
    }

    return <iframe src={url} title={title} allowFullScreen />;
  }

  return <p className="empty">This edition uses an unsupported media type.</p>;
}
