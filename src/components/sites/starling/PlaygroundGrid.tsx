"use client";

import { useEffect, useRef, useState } from "react";

import type { Media } from "@/lib/content";

import { MediaFrame, mediaRatio } from "./Media";
import s from "./starling.module.css";

/** Playground works in a grid; clicking one opens it large in a dialog (Esc or click to close). */
export function PlaygroundGrid({ items }: { items: Media[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open !== null) dialog.current?.showModal();
  }, [open]);

  const current = open !== null ? items[open] : undefined;

  return (
    <>
      <ul className={s.playgroundGrid}>
        {items.map((media, i) => (
          <li key={i}>
            <button type="button" className={s.zoomButton} onClick={() => setOpen(i)} aria-label={`Enlarge: ${media.alt}`}>
              {/* Thumbnails stay silent; the enlarged view below offers the sound. */}
              <MediaFrame media={media} sizes="(max-width: 700px) 50vw, 32vw" playback="loop" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className={s.lightbox}
        onClose={() => setOpen(null)}
        onClick={() => dialog.current?.close()}
        aria-label={current?.alt}
      >
        {current && (
          <div className={s.lightboxMedia} style={{ "--ratio": mediaRatio(current) } as React.CSSProperties}>
            <MediaFrame media={current} sizes="100vw" />
          </div>
        )}
      </dialog>
    </>
  );
}
