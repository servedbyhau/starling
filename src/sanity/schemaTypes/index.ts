import { blockTypes } from "./blocks";
import { aboutPage, homePage, playgroundPage, settings } from "./documents/pages";
import { project } from "./documents/project";
import { category, client } from "./documents/taxonomy";
import { imageItem, videoItem } from "./objects/items";
import { media } from "./objects/media";

/** Document types that exist exactly once; their document ID is the type name. */
export const SINGLETONS = new Set(["homePage", "aboutPage", "playgroundPage", "settings"]);

export const schemaTypes = [
  media,
  imageItem,
  videoItem,
  ...blockTypes,
  project,
  category,
  client,
  homePage,
  aboutPage,
  playgroundPage,
  settings,
];
