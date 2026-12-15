import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { stegaClean } from "next-sanity";

import { ProjectPage } from "@/components/sites/starling/ProjectPage";
import { getProject, getProjectSlugs } from "@/lib/content";

/** Projects published at build time are prerendered; newer ones render on first visit. */
export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  // stegaClean: no click-to-edit markers in the tab title while previewing drafts.
  const project = stegaClean(await getProject((await params).slug));
  if (!project) return {};
  const { image, description } = project.seo;
  return {
    title: project.subtitle ? `${project.title} — ${project.subtitle}` : project.title,
    // Left out when empty so the site-wide description from the layout applies.
    ...(description ? { description } : {}),
    ...(image ? { openGraph: { images: [{ url: image.url, width: image.width, height: image.height }] } } : {}),
  };
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  return <ProjectPage project={project} />;
}
