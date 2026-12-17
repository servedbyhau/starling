import { projectEditAttribute } from "@/lib/content";

import s from "./starling.module.css";

/**
 * A "fill me in" spot, shown only in the admin preview where a project still lacks a picture,
 * text or blocks. Clicking it opens that field in the form next to the page.
 * `path` is the field path, such as `cover` or `content[_key=="abc"].media`.
 */
export function EditSpot({
  project,
  path,
  label,
  kind = "media",
}: {
  project: string;
  path: string;
  label: string;
  /** media: fills a picture's place (16:9). line: a slim strip for text and details. */
  kind?: "media" | "line";
}) {
  return (
    <div
      className={kind === "media" ? s.editSpotMedia : s.editSpotLine}
      data-sanity={projectEditAttribute(project, path)}
      data-edit-spot=""
    >
      <span>{label}</span>
    </div>
  );
}
