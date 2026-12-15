import { defineDocuments, defineLocations, type DocumentLocation, type PresentationPluginOptions } from "sanity/presentation";

const page = (title: string, href: string) => defineLocations({ locations: [{ title, href }] });

/**
 * Tells the "Xem trực quan" tab which document a page shows (so the form opens next to it)
 * and, the other way round, which pages show a document (listed at the top of its form,
 * one click to open the preview there).
 */
export const resolve: PresentationPluginOptions["resolve"] = {
  mainDocuments: defineDocuments([
    { route: "/", filter: `_type == "homePage"` },
    { route: "/work/:slug", filter: `_type == "project" && slug.current == $slug` },
    { route: "/about", filter: `_type == "aboutPage"` },
    { route: "/playground", filter: `_type == "playgroundPage"` },
  ]),
  locations: {
    project: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc) => {
        const locations: DocumentLocation[] = [];
        if (doc?.slug) locations.push({ title: doc.title || "Dự án", href: `/work/${doc.slug}` });
        locations.push({ title: "Work", href: "/work" }, { title: "Trang chủ", href: "/" });
        return { locations };
      },
    }),
    // The Work page repeats the home headline.
    homePage: defineLocations({
      locations: [
        { title: "Trang chủ", href: "/" },
        { title: "Work", href: "/work" },
      ],
    }),
    aboutPage: page("About", "/about"),
    playgroundPage: page("Playground", "/playground"),
    category: page("Work", "/work"),
    client: page("Trang chủ", "/"),
    settings: page("Trang chủ", "/"),
  },
};
