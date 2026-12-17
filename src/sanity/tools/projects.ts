/**
 * Project data and actions for the admin's own screens (Bắt đầu, Dự án): the project list with
 * each project's status, and creating, duplicating, hiding and deleting projects.
 */
import { LexoRank } from "lexorank";
import { useEffect, useState } from "react";
import { type SanityClient, useClient } from "sanity";

import { apiVersion } from "../env";

export type ProjectStatus = "live" | "changed" | "draft" | "hidden";

export type ProjectRow = {
  /** The published id (no `drafts.` prefix). */
  id: string;
  title: string;
  slug?: string;
  /** Picture of the cover: the image, or the video's poster when there is one. */
  thumb?: string;
  coverIsVideo: boolean;
  hidden: boolean;
  orderRank?: string;
  updatedAt: string;
  published: boolean;
  draft: boolean;
  status: ProjectStatus;
};

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  live: "Đang hiện trên web",
  changed: "Có thay đổi chưa đăng",
  draft: "Bản nháp: chưa đăng lần nào",
  hidden: "Đã ẩn khỏi web",
};

export const STATUS_TONE: Record<ProjectStatus, "positive" | "caution" | "default" | "critical"> = {
  live: "positive",
  changed: "caution",
  draft: "caution",
  hidden: "default",
};

const PROJECTS = `*[_type == "project" && !(_id in path("versions.**"))]{
  _id, title, "slug": slug.current, hidden, orderRank, _updatedAt,
  "thumb": cover.image.asset->url,
  "coverIsVideo": defined(cover.video.asset)
}`;

type RawProject = {
  _id: string;
  title?: string;
  slug?: string;
  hidden?: boolean;
  orderRank?: string;
  _updatedAt: string;
  thumb?: string;
  coverIsVideo: boolean;
};

const publishedId = (id: string) => id.replace(/^drafts\./, "");

/** Joins each project's published copy and draft into one row, in the Work page order. */
function toRows(raw: RawProject[]): ProjectRow[] {
  const byId = new Map<string, { published?: RawProject; draft?: RawProject }>();
  for (const doc of raw) {
    const id = publishedId(doc._id);
    const entry = byId.get(id) ?? {};
    if (doc._id.startsWith("drafts.")) entry.draft = doc;
    else entry.published = doc;
    byId.set(id, entry);
  }
  const rows: ProjectRow[] = [];
  for (const [id, { published, draft }] of byId) {
    const current = (draft ?? published)!;
    const hidden = Boolean(current.hidden);
    const status: ProjectStatus = !published ? "draft" : published.hidden ? "hidden" : draft ? "changed" : "live";
    rows.push({
      id,
      title: current.title || "Chưa đặt tên",
      slug: current.slug,
      thumb: current.thumb ? `${current.thumb}?w=640&h=400&fit=crop&auto=format` : undefined,
      coverIsVideo: current.coverIsVideo,
      hidden,
      orderRank: current.orderRank,
      updatedAt: draft?._updatedAt ?? published!._updatedAt,
      published: Boolean(published),
      draft: Boolean(draft),
      status,
    });
  }
  return rows.sort((a, b) => (a.orderRank ?? "").localeCompare(b.orderRank ?? ""));
}

const NO_PARAMS = {};

export const useStudioClient = () => useClient({ apiVersion });

/**
 * Runs a query (drafts included) and runs it again whenever a matching document changes,
 * so the screen stays current while the owner edits elsewhere.
 */
export function useLiveQuery<T>(
  query: string,
  listenFilter: string,
  params: Record<string, unknown> = NO_PARAMS,
): { data: T | undefined; error?: Error } {
  const client = useStudioClient();
  const [state, setState] = useState<{ data: T | undefined; error?: Error }>({ data: undefined });

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () =>
      client
        .fetch<T>(query, params, { perspective: "raw" })
        .then((data) => alive && setState({ data }))
        .catch((error: Error) => alive && setState((s) => ({ ...s, error })));
    load();
    const subscription = client
      .listen(listenFilter, {}, { visibility: "query", includeResult: false, includeAllVersions: true })
      .subscribe(() => {
        clearTimeout(timer);
        timer = setTimeout(load, 300);
      });
    return () => {
      alive = false;
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [client, query, listenFilter, params]);

  return state;
}

export function useProjects() {
  const { data, error } = useLiveQuery<RawProject[]>(PROJECTS, `*[_type == "project"]`);
  return { projects: data ? toRows(data) : undefined, error };
}

/* ---------- Actions ---------- */

/** "Dự án Mới: Đà Lạt" → "du-an-moi-da-lat" (Vietnamese marks and đ removed). */
export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** A slug no other project uses: `base`, else `base-2`, `base-3`… */
async function freeSlug(client: SanityClient, base: string) {
  const taken = new Set(
    await client.fetch<string[]>(`*[_type == "project" && defined(slug.current)].slug.current`, {}, { perspective: "raw" }),
  );
  const root = base || "du-an";
  let slug = root;
  for (let n = 2; taken.has(slug); n++) slug = `${root}-${n}`;
  return slug;
}

/** The rank after the last project, as the sortable list gives a project created in the form. */
async function rankAtEnd(client: SanityClient) {
  const last = await client.fetch<string | null>(
    `*[_type == "project" && defined(orderRank)] | order(orderRank desc)[0].orderRank`,
    {},
    { perspective: "raw" },
  );
  const rank = last ? LexoRank.parse(last) : LexoRank.middle();
  return rank.genNext().genNext().toString();
}

/** A rank right after `rank` (before the next project's, if any). */
async function rankAfter(client: SanityClient, rank: string | undefined) {
  if (!rank) return rankAtEnd(client);
  const next = await client.fetch<string | null>(
    `*[_type == "project" && orderRank > $rank] | order(orderRank asc)[0].orderRank`,
    { rank },
    { perspective: "raw" },
  );
  const from = LexoRank.parse(rank);
  return next && next !== rank ? from.between(LexoRank.parse(next)).toString() : from.genNext().toString();
}

/** Creates a project draft with a name and a free address; returns its id and slug. */
export async function createProject(client: SanityClient, title: string) {
  const id = crypto.randomUUID();
  const slug = await freeSlug(client, slugify(title));
  await client.create({
    _id: `drafts.${id}`,
    _type: "project",
    title: title.trim(),
    slug: { _type: "slug", current: slug },
    orderRank: await rankAtEnd(client),
  });
  return { id, slug };
}

/** Copies a project (its draft if it has one) as a new draft right after it; returns the copy's id and slug. */
export async function duplicateProject(client: SanityClient, project: ProjectRow) {
  const source = await client.fetch<Record<string, unknown> | null>(
    `*[_id in [$draft, $id]] | order(_id desc)[0]`,
    { id: project.id, draft: `drafts.${project.id}` },
    { perspective: "raw" },
  );
  if (!source) throw new Error("Không tìm thấy dự án.");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- these system fields are not copied
  const { _id, _rev, _createdAt, _updatedAt, ...fields } = source;
  const id = crypto.randomUUID();
  const title = `${project.title} (bản sao)`;
  const slug = await freeSlug(client, `${project.slug || slugify(project.title)}-ban-sao`);
  await client.create({
    ...fields,
    _id: `drafts.${id}`,
    _type: "project",
    title,
    slug: { _type: "slug", current: slug },
    orderRank: await rankAfter(client, project.orderRank),
  });
  return { id, slug };
}

/** Hides a project from the site or shows it again, at once (no Publish needed). */
export async function setHidden(client: SanityClient, project: ProjectRow, hidden: boolean) {
  const tx = client.transaction();
  if (project.published) tx.patch(project.id, (p) => p.set({ hidden }));
  if (project.draft) tx.patch(`drafts.${project.id}`, (p) => p.set({ hidden }));
  await tx.commit();
}

/** Where else a project is used (the home page's Selected Works), which blocks deleting it. */
export async function usedBy(client: SanityClient, project: ProjectRow) {
  return client.fetch<{ _id: string; _type: string }[]>(
    `*[references($id) || references($draft)]{ _id, _type }`,
    { id: project.id, draft: `drafts.${project.id}` },
    { perspective: "raw" },
  );
}

/** Deletes a project: its published copy and its draft. */
export async function deleteProject(client: SanityClient, project: ProjectRow) {
  const tx = client.transaction();
  if (project.published) tx.delete(project.id);
  if (project.draft) tx.delete(`drafts.${project.id}`);
  await tx.commit();
}
