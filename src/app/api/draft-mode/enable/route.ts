import { defineEnableDraftMode } from "next-sanity/draft-mode";

import { client, previewToken } from "@/lib/content/sanity";

/** Called by the admin's "Xem trực quan" tab: checks the admin's secret, then turns on draft mode. */
export const { GET } = defineEnableDraftMode({ client: client.withConfig({ token: previewToken }) });
