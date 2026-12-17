/** "Dự án": every project as a cover card, with its status, a filter and a search. */
import { SearchIcon } from "@sanity/icons/Search";
import { Box, Button, Card, Container, Flex, Grid, Heading, Spinner, Stack, Text, TextInput } from "@sanity/ui";
import { useMemo, useState } from "react";

import { type ProjectRow, useProjects } from "./projects";
import { NewProjectButton, ProjectCard } from "./ui";

const FILTERS: { id: string; label: string; test: (p: ProjectRow) => boolean }[] = [
  { id: "all", label: "Tất cả", test: () => true },
  { id: "live", label: "Đang hiện", test: (p) => p.status === "live" || p.status === "changed" },
  { id: "unpublished", label: "Chưa đăng", test: (p) => p.status === "draft" || p.status === "changed" },
  { id: "hidden", label: "Đã ẩn", test: (p) => p.status === "hidden" },
];

export function ProjectsTool() {
  const { projects, error } = useProjects();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const shown = useMemo(() => {
    const test = FILTERS.find((f) => f.id === filter)!.test;
    const words = search.trim().toLowerCase();
    return (projects ?? []).filter((p) => test(p) && (!words || p.title.toLowerCase().includes(words)));
  }, [projects, filter, search]);

  return (
    <Card height="fill" overflow="auto" tone="transparent">
      <Container width={5} padding={[4, 5, 6]}>
        <Stack gap={5}>
          <Flex wrap="wrap" align="flex-end" gap={4}>
            <Stack gap={3} flex={1} style={{ minWidth: 240 }}>
              <Heading size={3}>Dự án</Heading>
              <Text muted size={1}>
                Bấm vào ảnh để mở và sửa. Bấm “…” để nhân bản, ẩn hoặc xoá. Thứ tự ở đây là thứ tự trên trang Work.
              </Text>
            </Stack>
            <Box style={{ width: 260, maxWidth: "100%" }}>
              <TextInput
                icon={SearchIcon}
                placeholder="Tìm theo tên…"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                aria-label="Tìm dự án"
              />
            </Box>
            <NewProjectButton />
          </Flex>

          <Flex wrap="wrap" gap={2} role="tablist" aria-label="Lọc theo trạng thái">
            {FILTERS.map((f) => (
              <Button
                key={f.id}
                role="tab"
                aria-selected={filter === f.id}
                mode={filter === f.id ? "default" : "ghost"}
                tone={filter === f.id ? "primary" : "default"}
                text={`${f.label} · ${(projects ?? []).filter(f.test).length}`}
                onClick={() => setFilter(f.id)}
              />
            ))}
          </Flex>

          {error ? (
            <Text>Không tải được danh sách: {error.message}</Text>
          ) : !projects ? (
            <Flex justify="center" padding={6}>
              <Spinner muted />
            </Flex>
          ) : shown.length ? (
            <Grid gridTemplateColumns={[1, 2, 3, 4]} gap={4}>
              {shown.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </Grid>
          ) : (
            <Card padding={5} radius={3} border>
              <Text align="center" muted>
                {projects.length ? "Không có dự án nào khớp." : "Chưa có dự án nào. Bấm “Dự án mới” để bắt đầu."}
              </Text>
            </Card>
          )}

          <Text size={1} muted>
            Ẩn khỏi web: dự án vẫn còn ở đây, bật lại lúc nào cũng được. Đổi thứ tự trên trang Work: vào Tất cả nội dung
            → Dự án và kéo thả.
          </Text>
        </Stack>
      </Container>
    </Card>
  );
}
