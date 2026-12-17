import { HomeIcon } from "@sanity/icons/Home";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { definePlugin } from "sanity";

import { ProjectsTool } from "./ProjectsTool";
import { StartTool } from "./StartTool";

/**
 * The admin's own screens, first in the top bar: "Bắt đầu" (opens when the admin loads) and
 * "Dự án" (every project as a cover card).
 */
export const starlingTools = definePlugin({
  name: "starling-tools",
  tools: [
    { name: "start", title: "Bắt đầu", icon: HomeIcon, component: StartTool },
    { name: "projects", title: "Dự án", icon: ProjectsIcon, component: ProjectsTool },
  ],
});
