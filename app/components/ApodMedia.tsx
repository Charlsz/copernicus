import Image from "next/image";
import type { Apod } from "../lib/types";

/** Originals can exceed 10 MB, so ask NASA's image host for a smaller one to optimize. */
function sourceUrl(url: string) {
  return url.includes("assets.science.nasa.gov/dynamicimage/")
    ? `${url}?w=2000&h=4000&fit=clip`
    : url;
}

/** Image, NASA-hosted video file, or embedded player, whichever the day has. */
export function ApodMedia({ apod, sizes }: { apod: Apod; sizes: string }) {
  const { image, videoUrl } = apod;
  if (videoUrl && /\.(mp4|webm|ogg|mov)(\?|$)/i.test(videoUrl)) {
    return <video aria-label={apod.title} controls playsInline poster={image?.url} preload="metadata" src={videoUrl} />;
  }
  if (videoUrl) {
    return <iframe allowFullScreen loading="lazy" src={videoUrl} title={apod.title} />;
  }
  if (image) {
    return (
      <Image
        alt={image.alt ?? apod.title}
        height={image.height}
        priority
        sizes={sizes}
        src={sourceUrl(image.url)}
        width={image.width}
      />
    );
  }
  return (
    <p className="unavailable">
      This entry is interactive. <a href={apod.pageUrl}>Open it at NASA</a>.
    </p>
  );
}
