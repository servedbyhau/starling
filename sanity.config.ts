"use client";

/** Admin (Sanity Studio) configuration, mounted at /admin by src/app/admin/[[...tool]]/page.tsx. */
import { viVNLocale } from "@sanity/locale-vi-vn";
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";

import { apiVersion, dataset, projectId, studioBasePath } from "./src/sanity/env";
import { resolve } from "./src/sanity/presentation";
import { schemaTypes, SINGLETONS } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";
import { starlingTools } from "./src/sanity/tools";

/** Actions a singleton keeps: no duplicate, no delete. */
const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

export default defineConfig({
  name: "starling",
  title: "Starling",
  basePath: studioBasePath,
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETONS.has(schemaType) ? actions.filter(({ action }) => action && SINGLETON_ACTIONS.has(action)) : actions,
  },
  // Features the owner does not use, hidden so the admin stays simple.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  plugins: [
    // First, so "Bắt đầu" is the screen the admin opens on.
    starlingTools(),
    // Side-by-side editing: the real site with unpublished changes next to the form.
    presentationTool({
      title: "Xem trực quan",
      resolve,
      previewUrl: { previewMode: { enable: "/api/draft-mode/enable" } },
    }),
    structureTool({ structure, title: "Tất cả nội dung" }),
    viVNLocale(),
    // GROQ playground for development only.
    ...(process.env.NODE_ENV === "development" ? [visionTool({ defaultApiVersion: apiVersion })] : []),
  ],
});
