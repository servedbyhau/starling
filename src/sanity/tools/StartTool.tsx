/**
 * "Bắt đầu", the admin's first screen: big buttons for the usual jobs, what is not published
 * yet, and the latest projects.
 */
import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { UserIcon } from "@sanity/icons/User";
import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { Box, Button, Card, Container, Flex, Grid, Heading, Stack, Text } from "@sanity/ui";
import type { ComponentType } from "react";

import { useLiveQuery, useProjects } from "./projects";
import { NewProjectButton, ProjectCard, useGo } from "./ui";

/** A big button to a common job. */
function Action({
  icon: Icon,
  title,
  note,
  onClick,
}: {
  icon: ComponentType;
  title: string;
  note: string;
  onClick: () => void;
}) {
  return (
    <Card
      as="button"
      type="button"
      padding={4}
      radius={3}
      border
      onClick={onClick}
      style={{ cursor: "pointer", textAlign: "left", minHeight: 150 }}
    >
      <Stack gap={4}>
        <Text size={4}>
          <Icon />
        </Text>
        <Stack gap={2}>
          <Text size={3} weight="semibold">
            {title}
          </Text>
          <Text size={1} muted>
            {note}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}

type Draft = { _id: string; _type: string; title?: string; name?: string; slug?: string };

const PAGE_NAME: Record<string, string> = {
  homePage: "Trang chủ",
  aboutPage: "About",
  playgroundPage: "Playground",
  settings: "Cài đặt chung",
};

/** The owner's content (not Sanity's own system documents). */
const CONTENT_TYPES = ["project", "homePage", "aboutPage", "playgroundPage", "settings", "category", "client"];
const DRAFT_PARAMS = { types: CONTENT_TYPES };

const PAGE_PATH: Record<string, string> = { homePage: "/", aboutPage: "/about", playgroundPage: "/playground" };

/** Pages and projects with changes not on the site yet, each with a button to open it and publish. */
function Unpublished() {
  const go = useGo();
  const { data } = useLiveQuery<Draft[]>(
    `*[_id in path("drafts.**") && _type in $types]{ _id, _type, title, name, "slug": slug.current } | order(_updatedAt desc)`,
    `*[_id in path("drafts.**")]`,
    DRAFT_PARAMS,
  );
  if (!data?.length) return null;

  const name = (d: Draft) =>
    PAGE_NAME[d._type] ??
    (d._type === "project"
      ? `Dự án: ${d.title || "Chưa đặt tên"}`
      : d._type === "category"
        ? `Danh mục: ${d.title ?? ""}`
        : d._type === "client"
          ? `Khách hàng: ${d.name ?? ""}`
          : (d.title ?? d._type));

  const open = (d: Draft) => {
    const id = d._id.replace(/^drafts\./, "");
    if (d._type === "project") go.project(id, d.slug);
    else if (PAGE_PATH[d._type]) go.page(d._type, PAGE_PATH[d._type]);
    else go.form(id, d._type);
  };

  return (
    <Card padding={4} radius={3} tone="caution" border>
      <Stack gap={4}>
        <Flex align="center" gap={3}>
          <Text size={2}>
            <WarningOutlineIcon />
          </Text>
          <Stack gap={2}>
            <Text weight="semibold">Có thay đổi chưa đăng lên web</Text>
            <Text size={1} muted>
              Khách vào web chưa thấy những thay đổi này. Mở ra xem lại, rồi bấm Đăng (Publish).
            </Text>
          </Stack>
        </Flex>
        <Stack gap={2}>
          {data.map((d) => (
            <Flex key={d._id} align="center" gap={3}>
              <Box flex={1}>
                <Text size={1}>{name(d)}</Text>
              </Box>
              <Button mode="ghost" text="Mở để xem và Đăng" fontSize={1} padding={2} onClick={() => open(d)} />
            </Flex>
          ))}
        </Stack>
      </Stack>
    </Card>
  );
}

/** The four most recently edited projects. */
function Recent() {
  const go = useGo();
  const { projects } = useProjects();
  if (!projects?.length) return null;
  const recent = [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
  return (
    <Stack gap={4}>
      <Flex align="center" justify="space-between" gap={3}>
        <Heading size={1} as="h2">
          Dự án sửa gần đây
        </Heading>
        <Button mode="bleed" tone="primary" text={`Xem tất cả ${projects.length} dự án →`} onClick={() => go.tool("projects")} />
      </Flex>
      <Grid gridTemplateColumns={[1, 2, 4]} gap={4}>
        {recent.map((project) => (
          <ProjectCard key={project.id} project={project} withMenu={false} />
        ))}
      </Grid>
    </Stack>
  );
}

export function StartTool() {
  const go = useGo();
  return (
    <Card height="fill" overflow="auto" tone="transparent">
      <Container width={4} padding={[4, 5, 6]}>
        <Stack gap={6}>
          <Stack gap={3}>
            <Heading size={3}>Chào bạn. Hôm nay bạn muốn làm gì?</Heading>
            <Text muted>Bấm một ô bên dưới để bắt đầu.</Text>
          </Stack>

          <Grid gridTemplateColumns={[1, 2, 3]} gap={4}>
            <NewProjectButton large />
            <Action
              icon={HomeIcon}
              title="Sửa trang chủ"
              note="Video showreel, tiêu đề lớn, dự án nổi bật, logo khách hàng"
              onClick={() => go.page("homePage", "/")}
            />
            <Action
              icon={SparklesIcon}
              title="Thêm vào Playground"
              note="Kéo nhiều ảnh, video vào cùng lúc"
              onClick={() => go.page("playgroundPage", "/playground")}
            />
            <Action
              icon={UserIcon}
              title="Sửa trang About"
              note="Tiêu đề và các cột giới thiệu"
              onClick={() => go.page("aboutPage", "/about")}
            />
            <Action
              icon={CogIcon}
              title="Cài đặt web"
              note="Email, mạng xã hội, ẩn hiện trang trên menu, mô tả khi chia sẻ link"
              onClick={() => go.form("settings", "settings")}
            />
          </Grid>

          <Unpublished />
          <Recent />
        </Stack>
      </Container>
    </Card>
  );
}
