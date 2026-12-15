"use client";

import dynamic from "next/dynamic";

/*
 * The preview tools are loaded only when draft mode is on. Imported directly they would be
 * bundled into every public page (Next ships every client component a layout imports),
 * adding ~70 KB of scripts that visitors never use.
 */
const VisualEditing = dynamic(() => import("next-sanity/visual-editing").then((m) => m.VisualEditing), {
  ssr: false,
});
const DraftModeBar = dynamic(() => import("./DraftModeBar").then((m) => m.DraftModeBar), { ssr: false });

/** Click-to-edit outlines and instant updates inside the admin's "Xem trực quan" tab, plus the exit bar. */
export function PreviewTools() {
  return (
    <>
      <VisualEditing />
      <DraftModeBar />
    </>
  );
}
