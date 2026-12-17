"use client";

import { VisualEditing } from "next-sanity/visual-editing";

import { editOverlays } from "./EditOverlays";

/** Click-to-edit outlines, instant updates and the Vietnamese block buttons of the admin preview. */
export function VisualEditingTools() {
  return <VisualEditing components={editOverlays} />;
}
