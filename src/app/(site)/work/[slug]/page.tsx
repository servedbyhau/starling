import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectPage } from "@/components/sites/starling/ProjectPage";
import { getProject, getProjectSlugs } from "@/lib/content";

/** Projects published at build time are prerendered; newer ones render on first visit. */
export async function generateStaticParams() {
  return (await getProjectSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  const { image, description } = project.seo;
  return {
    title: project.subtitle ? `${project.title} — ${project.subtitle}` : project.title,
    description,
    openGraph: { images: image ? [{ url: image.url, width: image.width, height: image.height }] : undefined },
  };
}

export default async function Page({ params }: PageProps<"/work/[slug]">) {
  const project = await getProject((await params).slug);
  if (!project) notFound();
  return <ProjectPage project={project} />;
}
