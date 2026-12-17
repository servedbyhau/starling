import Image from "next/image";

import type { Media as MediaData } from "@/lib/content";

import s from "./starling.module.css";
import { Video } from "./Video";

type FillProps = {
  media: MediaData;
  /** next/image sizes: how wide the media is shown, e.g. "96vw". */
  sizes: string;
  priority?: boolean;
  /** Let a video without a poster resize its box to its own aspect ratio. */
  adaptive?: boolean;
  /** Overrides the editor's choice: the showreel always has sound, covers never do. */
  playback?: MediaData["playback"];
};

const posterUrl = (url: string) => `${url}?w=1600&fit=max&auto=format`;

/** Fills its positioned parent (object-fit: cover), keeping the chosen focus point in frame. */
export function MediaFill({ media, sizes, priority, adaptive, playback }: FillProps) {
  const { image, video } = media;
  const objectPosition = image?.focus ? `${image.focus.x * 100}% ${image.focus.y * 100}%` : undefined;

  if (video) {
    return (
      <Video
        src={video.url}
        type={video.mimeType}
        poster={image ? posterUrl(image.url) : undefined}
        playback={playback ?? media.playback}
        label={media.alt}
        objectPosition={objectPosition}
        adaptive={adaptive && !image}
      />
    );
  }
  if (!image) return null;
  return (
    <Image
      src={image.url}
      alt={media.alt}
      fill
      sizes={sizes}
      priority={priority}
      placeholder={image.lqip ? "blur" : "empty"}
      blurDataURL={image.lqip}
      className="object-cover"
      style={{ objectPosition }}
    />
  );
}

/** Media at its own aspect ratio, with rounded corners and an optional caption below. */
export function MediaFrame({
  media,
  sizes,
  priority,
  className,
  playback,
}: Omit<FillProps, "adaptive"> & { className?: string }) {
  const ratio = media.image ? media.image.width / media.image.height : undefined;
  return (
    <figure className={[s.mediaFrame, className].filter(Boolean).join(" ")}>
      <div className={s.mediaBox} style={ratio ? { aspectRatio: ratio } : undefined}>
        <MediaFill media={media} sizes={sizes} priority={priority} playback={playback} adaptive />
      </div>
      {media.caption && <figcaption className={s.caption}>{media.caption}</figcaption>}
    </figure>
  );
}

/** Width/height ratio used to size an item in a justified row (videos without a poster: 16:9). */
export const mediaRatio = (media: MediaData) => (media.image ? media.image.width / media.image.height : 16 / 9);
