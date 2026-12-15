/** Settings for the `sanity` command line (typegen, dataset export, login). */
import { defineCliConfig } from "sanity/cli";

import { dataset, projectId } from "./src/sanity/env";

export default defineCliConfig({
  api: { projectId, dataset },
  typegen: {
    path: "./src/lib/content/**/*.ts",
    schema: "./schema.json",
    generates: "./src/lib/content/sanity.types.ts",
  },
});
