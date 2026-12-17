"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type SyntheticEvent } from "react";

import s from "./starling.module.css";

type VideoProps = {
  src: string;
  type?: string;
  poster?: string;
  /** loop: short clip, always silent. player: video with sound. */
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

/* ---------- Sound, shared by every video on the page ---------- */

/** The visitor's choice for this visit: sound wanted unless they muted a video themselves. */
const SOUND_KEY = "starling-sound";
const soundWanted = () => {
  try {
    return sessionStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
};
const rememberSound = (on: boolean) => {
  try {
    sessionStorage.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // Private mode without storage: the choice lasts until the page reloads.
  }
};
/** Browsers allow sound only once the visitor has clicked, tapped or typed on the site. */
const hasInteracted = () => navigator.userActivation?.hasBeenActive ?? true;

/** Only one video is heard at a time. */
let audible: HTMLVideoElement | null = null;

/** Mutes or unmutes from code, marking it so onVolumeChange can tell it from the visitor's own click. */
function setMuted(el: HTMLVideoElement, muted: boolean) {
  el.dataset.mutedByCode = String(muted);
  el.muted = muted;
  if (muted && audible === el) audible = null;
  if (!muted) {
    if (audible && audible !== el) setMuted(audible, true);
    audible = el;
  }
}

/** Inside a lightbox or a link, a click on the video's own controls must not close or follow it. */
const keepClick = (event: MouseEvent) => event.stopPropagation();

/** Share of a video with sound that must be on screen before it starts. */
const SOUND_THRESHOLD = 0.5;

/**
 * Videos start downloading only when they come near the screen.
 * Short clips loop silently while on screen. Videos with sound play when half on screen, with
 * sound if the browser allows it (the visitor has already clicked on the site), otherwise muted
 * with a "Sound on" button; they stop and go quiet when scrolled away or when the tab is hidden.
 */
export function Video({ src, type, poster, playback, label, objectPosition, adaptive }: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const onScreen = useRef(false);
  /** Starts the video as the visible-on-screen rules say; set by the effect below. */
  const startRef = useRef<() => void>(undefined);
  const [near, setNear] = useState(false);
  const [hearing, setHearing] = useState(false);
  const still = useReducedMotion();
  const withSound = playback === "player";

  useEffect(() => {
    const el = ref.current;
    if (!el || still) return;

    const start = () => {
      if (withSound && soundWanted() && hasInteracted()) {
        setMuted(el, false);
        el.play().catch(() => {
          // Blocked by the browser: play silently and let the visitor turn the sound on.
          setMuted(el, true);
          el.play().catch(() => undefined);
        });
      } else {
        setMuted(el, true);
        el.play().catch(() => undefined);
      }
    };
    const stop = () => {
      el.pause();
      setMuted(el, true);
    };
    startRef.current = start;

    const approach = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setNear(true);
          approach.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    const threshold = withSound ? SOUND_THRESHOLD : 0.1;
    const visible = new IntersectionObserver(
      ([entry]) => {
        const shown = !!entry?.isIntersecting && entry.intersectionRatio >= threshold - 0.01;
        if (shown === onScreen.current) return;
        onScreen.current = shown;
        // Without a source yet, the effect on `near` starts it once the source is in place.
        if (shown && !document.hidden && el.getAttribute("src")) start();
        else if (!shown) stop();
      },
      { threshold },
    );
    const onTabChange = () => {
      if (document.hidden) stop();
      else if (onScreen.current) start();
    };

    approach.observe(el);
    visible.observe(el);
    document.addEventListener("visibilitychange", onTabChange);
    return () => {
      approach.disconnect();
      visible.disconnect();
      document.removeEventListener("visibilitychange", onTabChange);
      stop();
    };
  }, [still, withSound]);

  // The source arrives a render after the video comes near: start it if it is already on screen.
  useEffect(() => {
    if (near && onScreen.current && !document.hidden) startRef.current?.();
  }, [near]);

  const onLoadedMetadata = (event: SyntheticEvent<HTMLVideoElement>) => {
    const video = event.currentTarget;
    if (adaptive && video.videoWidth && video.parentElement) {
      video.parentElement.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    }
  };

  const onVolumeChange = (event: SyntheticEvent<HTMLVideoElement>) => {
    const el = event.currentTarget;
    setHearing(!el.muted);
    // The visitor used the player's own mute button: remember it for the other videos.
    if (String(el.muted) !== el.dataset.mutedByCode) {
      el.dataset.mutedByCode = String(el.muted);
      rememberSound(!el.muted);
      if (!el.muted) setMuted(el, false);
      else if (audible === el) audible = null;
    }
  };

  const turnSoundOn = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    const el = ref.current;
    if (!el) return;
    rememberSound(true);
    // Unmute inside the click itself, or the browser blocks the sound.
    setMuted(el, false);
    el.currentTime = 0;
    el.play().catch(() => undefined);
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
        // Muted until code decides otherwise; React only sets this once.
        muted
        loop
        playsInline
        controls={hearing}
        preload="none"
        poster={poster}
        aria-label={label}
        style={{ objectPosition }}
        onLoadedMetadata={onLoadedMetadata}
        onVolumeChange={withSound ? onVolumeChange : undefined}
        onClick={hearing ? keepClick : undefined}
      />
      {withSound && !hearing && (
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
