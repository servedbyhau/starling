"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type SyntheticEvent } from "react";

import s from "./starling.module.css";

type VideoProps = {
  src: string;
  type?: string;
  poster?: string;
  playback: "loop" | "player";
  label: string;
  objectPosition?: string;
  /** Resize the parent box to the video's own aspect ratio once it is known. */
  adaptive?: boolean;
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/** Visitors who ask for less motion get a still poster with play controls instead of a loop. */
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);

/**
 * Loop clips start downloading only when they come near the screen and pause when they leave it.
 * Player videos (long videos, showreel) download nothing until the visitor presses play.
 */
export function Video({ src, type, poster, playback, label, objectPosition, adaptive }: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const still = useReducedMotion();
  const isLoop = playback === "loop" && !still;

  useEffect(() => {
    const el = ref.current;
    if (!el || !isLoop) return;
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          approach.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    const visible = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) el.play().catch(() => undefined);
        else el.pause();
      },
      { threshold: 0.1 },
    );
    approach.observe(el);
    visible.observe(el);
    return () => {
      approach.disconnect();
      visible.disconnect();
    };
  }, [isLoop]);

  const onLoadedMetadata = (event: SyntheticEvent<HTMLVideoElement>) => {
    const video = event.currentTarget;
    if (adaptive && video.videoWidth && video.parentElement) {
      video.parentElement.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    }
  };

  if (!isLoop) {
    return (
      <video
        ref={ref}
        className={s.video}
        controls
        playsInline
        preload="none"
        poster={poster}
        aria-label={label}
        style={{ objectPosition }}
        onLoadedMetadata={onLoadedMetadata}
      >
        <source src={src} type={type} />
      </video>
    );
  }

  return (
    <video
      ref={ref}
      className={s.video}
      src={near ? src : undefined}
      muted
      loop
      autoPlay
      playsInline
      preload="none"
      poster={poster}
      aria-label={label}
      style={{ objectPosition }}
      onLoadedMetadata={onLoadedMetadata}
    />
  );
}
