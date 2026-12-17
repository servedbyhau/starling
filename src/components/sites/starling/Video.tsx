"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type SyntheticEvent } from "react";

import s from "./starling.module.css";

type VideoProps = {
  src: string;
  type?: string;
  poster?: string;
  /** loop: short clip, always silent. player: video with sound, unmuted by the visitor. */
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
/** Visitors who ask for less motion get a still poster with play controls instead of autoplay. */
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);

/** Inside a lightbox or a link, a click on the video's own controls must not close or follow it. */
const keepClick = (event: MouseEvent) => event.stopPropagation();

/**
 * Videos start downloading only when they come near the screen, play muted while on screen
 * and pause when they leave it. Browsers never autoplay with sound, so videos with sound show a
 * "Sound on" button: it restarts the video with sound and hands control to the visitor.
 */
export function Video({ src, type, poster, playback, label, objectPosition, adaptive }: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const still = useReducedMotion();
  const withSound = playback === "player";

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;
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
        // Once the visitor turned the sound on, they decide when it plays again.
        if (entry?.isIntersecting) {
          if (el.muted) el.play().catch(() => undefined);
        } else el.pause();
      },
      { threshold: 0.1 },
    );
    approach.observe(el);
    visible.observe(el);
    return () => {
      approach.disconnect();
      visible.disconnect();
    };
  }, [still]);

  const onLoadedMetadata = (event: SyntheticEvent<HTMLVideoElement>) => {
    const video = event.currentTarget;
    if (adaptive && video.videoWidth && video.parentElement) {
      video.parentElement.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    }
  };

  const turnSoundOn = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    const el = ref.current;
    if (!el) return;
    // Unmute inside the click itself, or the browser blocks the sound.
    el.muted = false;
    el.currentTime = 0;
    el.play().catch(() => undefined);
    setSoundOn(true);
  };

  if (still) {
    return (
      <video
        ref={ref}
        className={s.video}
        controls
        muted={!withSound}
        playsInline
        preload="none"
        poster={poster}
        aria-label={label}
        style={{ objectPosition }}
        onLoadedMetadata={onLoadedMetadata}
        onClick={keepClick}
      >
        <source src={src} type={type} />
      </video>
    );
  }

  return (
    <>
      <video
        ref={ref}
        className={s.video}
        src={near ? src : undefined}
        muted={!soundOn}
        loop
        autoPlay
        playsInline
        controls={soundOn}
        preload="none"
        poster={poster}
        aria-label={label}
        style={{ objectPosition }}
        onLoadedMetadata={onLoadedMetadata}
        onClick={soundOn ? keepClick : undefined}
      />
      {withSound && !soundOn && (
        <button type="button" className={s.soundButton} onClick={turnSoundOn}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
            <path d="M17 9l4 6M21 9l-4 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
          Sound on
        </button>
      )}
    </>
  );
}
