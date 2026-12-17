/** Pieces shared by the admin's own screens: navigation, project cards and the dialogs. */
import { AddIcon } from "@sanity/icons/Add";
import { CopyIcon } from "@sanity/icons/Copy";
import { EditIcon } from "@sanity/icons/Edit";
import { EllipsisHorizontalIcon } from "@sanity/icons/EllipsisHorizontal";
import { EyeClosedIcon } from "@sanity/icons/EyeClosed";
import { EyeOpenIcon } from "@sanity/icons/EyeOpen";
import { ImageIcon } from "@sanity/icons/Image";
import { LaunchIcon } from "@sanity/icons/Launch";
import { PlayIcon } from "@sanity/icons/Play";
import { TrashIcon } from "@sanity/icons/Trash";
import {
  Badge,
  Box,
  Button,
  Card,
  Dialog,
  Flex,
  Stack,
  Text,
  TextInput,
} from "@sanity/ui";
import { Menu, MenuButton, MenuDivider, MenuItem } from "@sanity/ui/menu";
import { useToast } from "@sanity/ui/toast";
import { type FormEvent, useCallback, useEffect, useId, useState } from "react";
import { useRouter } from "sanity/router";

import { studioBasePath } from "../env";
import {
  createProject,
  deleteProject,
  duplicateProject,
  type ProjectRow,
  setHidden,
  STATUS_LABEL,
  STATUS_TONE,
  usedBy,
  useStudioClient,
} from "./projects";

/** Where the admin's buttons lead. */
export function useGo() {
  const router = useRouter();
  return {
    /** A project, open in "Xem trực quan": its page on the left, its form on the right. */
    project: (id: string, slug?: string) =>
      router.navigateIntent("edit", { id, type: "project", mode: "presentation", preview: slug ? `/work/${slug}` : "/work" }),
    /** A page document (Trang chủ, About, Playground), open in "Xem trực quan" on that page. */
    page: (type: string, preview: string) =>
      router.navigateIntent("edit", { id: type, type, mode: "presentation", preview }),
    /** Any document, open in its form in "Tất cả nội dung". */
    form: (id: string, type: string) => router.navigateIntent("edit", { id, type, mode: "structure" }),
    /** A place in "Tất cả nội dung", by its path, e.g. `settings`. */
    content: (path: string) => router.navigateUrl({ path: `${studioBasePath}/structure/${path}` }),
    /** Another of the admin's tools, e.g. `projects`. */
    tool: (name: string) => router.navigateUrl({ path: `${studioBasePath}/${name}` }),
  };
}

/** The site's own address for a project page (opens in a new tab). */
const siteUrl = (slug: string) => `${window.location.origin}/work/${slug}`;

/** The cover of a project, or a stand-in when it has none yet. */
export function Cover({ project }: { project: ProjectRow }) {
  return (
    <Card tone="transparent" style={{ aspectRatio: "16 / 10", position: "relative", overflow: "hidden" }}>
      {project.thumb ? (
        // eslint-disable-next-line @next/next/no-img-element -- a small admin thumbnail, already sized by the image CDN
        <img
          src={project.thumb}
          alt=""
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <Flex align="center" justify="center" direction="column" gap={3} style={{ position: "absolute", inset: 0 }}>
          <Text size={4} muted>
            {project.coverIsVideo ? <PlayIcon /> : <ImageIcon />}
          </Text>
          <Text size={1} muted>
            {project.coverIsVideo ? "Ảnh bìa là video" : "Chưa có ảnh bìa"}
          </Text>
        </Flex>
      )}
    </Card>
  );
}

/** A project in a grid: its cover and name open it; "…" holds the other actions. */
export function ProjectCard({ project, withMenu = true }: { project: ProjectRow; withMenu?: boolean }) {
  const go = useGo();
  const client = useStudioClient();
  const toast = useToast();
  const [deleting, setDeleting] = useState(false);

  const run = useCallback(
    async (work: () => Promise<unknown>, done: string) => {
      try {
        await work();
        toast.push({ status: "success", title: done });
      } catch (error) {
        toast.push({ status: "error", title: "Không làm được", description: (error as Error).message });
      }
    },
    [toast],
  );

  return (
    <Card radius={3} border overflow="hidden" style={{ position: "relative" }}>
      <Card
        as="button"
        type="button"
        onClick={() => go.project(project.id, project.slug)}
        style={{ display: "block", width: "100%", padding: 0, border: 0, cursor: "pointer", textAlign: "left" }}
        aria-label={`Mở ${project.title} để sửa`}
      >
        <Cover project={project} />
      </Card>
      <Flex align="center" gap={2} padding={3}>
        <Stack gap={2} flex={1} style={{ minWidth: 0 }}>
          <Text weight="semibold" textOverflow="ellipsis">
            {project.title}
          </Text>
          <Box>
            <Badge tone={STATUS_TONE[project.status]} fontSize={0}>
              {STATUS_LABEL[project.status]}
            </Badge>
          </Box>
        </Stack>
        {withMenu && (
          <MenuButton
            id={`project-menu-${project.id}`}
            button={<Button icon={EllipsisHorizontalIcon} mode="bleed" aria-label="Thêm thao tác" />}
            popover={{ portal: true, placement: "bottom-end" }}
            menu={
              <Menu>
                <MenuItem icon={EditIcon} text="Mở để sửa" onClick={() => go.project(project.id, project.slug)} />
                {project.status === "live" || project.status === "changed" ? (
                  <MenuItem
                    icon={LaunchIcon}
                    text="Xem trên web"
                    onClick={() => project.slug && window.open(siteUrl(project.slug), "_blank", "noopener")}
                  />
                ) : null}
                <MenuItem
                  icon={CopyIcon}
                  text="Nhân bản"
                  onClick={() => run(() => duplicateProject(client, project), "Đã tạo bản sao (bản nháp, chưa hiện trên web)")}
                />
                {project.hidden ? (
                  <MenuItem
                    icon={EyeOpenIcon}
                    text="Hiện lại trên web"
                    onClick={() => run(() => setHidden(client, project, false), `Đã hiện lại “${project.title}”`)}
                  />
                ) : (
                  <MenuItem
                    icon={EyeClosedIcon}
                    text="Ẩn khỏi web"
                    onClick={() => run(() => setHidden(client, project, true), `Đã ẩn “${project.title}” khỏi web`)}
                  />
                )}
                <MenuDivider />
                <MenuItem icon={TrashIcon} text="Xoá…" tone="critical" onClick={() => setDeleting(true)} />
              </Menu>
            }
          />
        )}
      </Flex>
      {deleting && <DeleteDialog project={project} onClose={() => setDeleting(false)} />}
    </Card>
  );
}

/** Asks before deleting, and explains when the home page still uses the project. */
function DeleteDialog({ project, onClose }: { project: ProjectRow; onClose: () => void }) {
  const client = useStudioClient();
  const toast = useToast();
  const [usage, setUsage] = useState<{ _id: string; _type: string }[] | undefined>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    usedBy(client, project).then(setUsage, () => setUsage([]));
  }, [client, project]);

  const usedOnHome = usage?.some((doc) => doc._type === "homePage");
  const blocked = Boolean(usage?.length);

  const confirm = async () => {
    setBusy(true);
    try {
      await deleteProject(client, project);
      toast.push({ status: "success", title: `Đã xoá “${project.title}”` });
      onClose();
    } catch (error) {
      toast.push({ status: "error", title: "Không xoá được", description: (error as Error).message });
      setBusy(false);
    }
  };

  return (
    <Dialog
      id={`delete-${project.id}`}
      header={`Xoá “${project.title}”?`}
      onClose={onClose}
      width={1}
      footer={
        <Flex gap={2} justify="flex-end" padding={3}>
          <Button mode="ghost" text="Thôi" onClick={onClose} />
          {blocked ? (
            <Button
              tone="primary"
              text="Ẩn khỏi web thay vì xoá"
              onClick={async () => {
                await setHidden(client, project, true);
                toast.push({ status: "success", title: `Đã ẩn “${project.title}” khỏi web` });
                onClose();
              }}
            />
          ) : (
            <Button tone="critical" text="Xoá hẳn" loading={busy} disabled={!usage} onClick={confirm} />
          )}
        </Flex>
      }
    >
      <Box padding={4}>
        <Stack gap={4}>
          {blocked ? (
            <Text>
              {usedOnHome
                ? "Dự án này đang được chọn ở Trang chủ (Selected Works) nên chưa xoá được. Bỏ chọn nó ở Trang chủ trước, hoặc ẩn nó khỏi web."
                : "Dự án này đang được dùng ở trang khác nên chưa xoá được. Bạn có thể ẩn nó khỏi web."}
            </Text>
          ) : (
            <>
              <Text>Dự án và mọi ảnh, chữ trong bài sẽ bị xoá khỏi web và khỏi admin.</Text>
              <Text muted size={1}>
                Nếu chỉ muốn tạm cất đi, chọn “Ẩn khỏi web” trong menu “…”: bật lại lúc nào cũng được.
              </Text>
            </>
          )}
        </Stack>
      </Box>
    </Dialog>
  );
}

/** "Dự án mới": asks for the name, creates the project and opens it to fill in. */
export function NewProjectButton({ large = false }: { large?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {large ? (
        <Card
          as="button"
          type="button"
          tone="primary"
          padding={4}
          radius={3}
          shadow={1}
          onClick={() => setOpen(true)}
          style={{ cursor: "pointer", textAlign: "left", border: 0, minHeight: 150 }}
        >
          <Stack gap={4}>
            <Text size={4}>
              <AddIcon />
            </Text>
            <Stack gap={2}>
              <Text size={3} weight="semibold">
                Thêm dự án mới
              </Text>
              <Text size={1} muted>
                Đặt tên, rồi thêm ảnh bìa, ảnh, video, chữ ngay trên trang
              </Text>
            </Stack>
          </Stack>
        </Card>
      ) : (
        <Button icon={AddIcon} text="Dự án mới" tone="primary" onClick={() => setOpen(true)} />
      )}
      {open && <NewProjectDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function NewProjectDialog({ onClose }: { onClose: () => void }) {
  const client = useStudioClient();
  const toast = useToast();
  const go = useGo();
  const inputId = useId();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const { id, slug } = await createProject(client, title);
      onClose();
      go.project(id, slug);
    } catch (error) {
      toast.push({ status: "error", title: "Không tạo được dự án", description: (error as Error).message });
      setBusy(false);
    }
  };

  return (
    <Dialog id="new-project" header="Dự án mới" onClose={onClose} width={1}>
      <form onSubmit={submit}>
        <Box padding={4}>
          <Stack gap={3}>
            <Text as="label" htmlFor={inputId} weight="semibold" size={1}>
              Tên dự án
            </Text>
            <TextInput
              id={inputId}
              value={title}
              autoFocus
              placeholder="Ví dụ: Gitlab Duo"
              onChange={(event) => setTitle(event.currentTarget.value)}
            />
            <Text size={1} muted>
              Bấm Tạo, trang của dự án mở ra. Ở đó bấm vào từng ô để thêm ảnh bìa, thông tin, ảnh, video, chữ.
              Xong thì bấm Đăng (Publish).
            </Text>
          </Stack>
        </Box>
        <Flex gap={2} justify="flex-end" padding={3}>
          <Button mode="ghost" text="Thôi" onClick={onClose} />
          <Button type="submit" tone="primary" text="Tạo" loading={busy} disabled={!title.trim()} />
        </Flex>
      </form>
    </Dialog>
  );
}
