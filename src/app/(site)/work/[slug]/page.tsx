import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { stegaClean } from "next-sanity";

import { ProjectPage } from "@/components/sites/starling/ProjectPage";
import { getProject, getProjectSlugs, getSettings, toShareImage } from "@/lib/content";

/** Projects published at build time are prerendered; newer ones render on first visit. */
export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  // stegaClean: no click-to-edit markers in the tab title while previewing drafts.
  const { isEnabled: preview } = await draftMode();
  const [project, settings] = stegaClean(await Promise.all([getProject(slug, { preview }), getSettings()]));
  if (!project) return {};
  const { image, description } = project.seo;
  return {
    title: project.subtitle ? `${project.title} — ${project.subtitle}` : project.title,
    // Left out when empty so the site-wide description from the layout applies.
    ...(description ? { description } : {}),
    alternates: { canonical: `/work/${slug}` },
    // openGraph replaces the layout's whole block, so it repeats siteName. With no image (a cover
    // that is only a video) it is left out and the site-wide share picture applies.
    ...(image ? { openGraph: { type: "article", siteName: settings.siteName, images: [toShareImage(image)] } } : {}),
  };
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const [{ slug }, { isEnabled: preview }] = await Promise.all([params, draftMode()]);
  const project = await getProject(slug, { preview });
  if (!project) notFound();
  return <ProjectPage project={project} editable={preview} />;
}
