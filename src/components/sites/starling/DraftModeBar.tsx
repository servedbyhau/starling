"use client";

import { useIsPresentationTool } from "next-sanity/hooks";

import s from "./starling.module.css";

/**
 * Shown when draft mode is on outside the admin (for example after opening the preview in a
 * new tab), so the owner knows they see unpublished content and can leave it.
 */
export function DraftModeBar() {
  const inAdmin = useIsPresentationTool();
  if (inAdmin !== false) return null;
  return (
    <div className={s.draftBar} role="status">
      Đang xem bản nháp
      {/* A plain link: prefetching this route would turn draft mode off by itself. */}
      <a href="/api/draft-mode/disable">Thoát</a>
    </div>
  );
}
