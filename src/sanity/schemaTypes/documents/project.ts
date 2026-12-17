import { ProjectsIcon } from "@sanity/icons/Projects";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType, getPublishedId, type SlugValue } from "sanity";

import { apiVersion } from "../../env";

export const project = defineType({
  name: "project",
  title: "Dự án",
  type: "document",
  icon: ProjectsIcon,
  // One scrolling form in the order the page reads, so nothing hides behind a tab.
  fieldsets: [
    { name: "intro", title: "1. Đầu bài", description: "Tên, ảnh bìa và hình lớn ở đầu trang dự án." },
    {
      name: "details",
      title: "2. Thông tin dự án",
      description: "Client, Team, Challenge, Solution… Ô nào để trống thì trang không hiện ô đó.",
      options: { collapsible: true, collapsed: false },
    },
    {
      name: "advanced",
      title: "4. Nâng cao: ẩn bài, mô tả khi chia sẻ link",
      description: "Thường không cần sửa.",
      options: { collapsible: true, collapsed: true },
    },
  ],
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "project" }),
    defineField({
      name: "title",
      title: "Tên dự án",
      type: "string",
      fieldset: "intro",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Đường dẫn",
      type: "slug",
      fieldset: "intro",
      description: "Phần cuối địa chỉ trang, ví dụ gitlab-duo → /work/gitlab-duo. Bấm Tạo để tạo từ tên.",
      options: { source: "title", maxLength: 80 },
      validation: (rule) => [
        rule.required(),
        // Links to the old address (shared, on Google) stop working, so say so before Publish.
        rule
          .custom<SlugValue>(async (value, context) => {
            const docId = context.document?._id;
            const id = docId && getPublishedId(docId);
            if (!id || !value?.current) return true;
            const published = await context
              .getClient({ apiVersion })
              .fetch<string | null>("*[_id == $id][0].slug.current", { id }, { perspective: "published" });
            if (!published || published === value.current) return true;
            return `Dự án đang ở /work/${published}. Đổi đường dẫn thì các link cũ đã gửi đi hoặc trên Google sẽ không vào được nữa.`;
          })
          .warning(),
      ],
    }),
    defineField({
      name: "subtitle",
      title: "Tagline",
      type: "string",
      fieldset: "intro",
      description: "Dòng nhỏ cạnh tên ở đầu trang dự án, ví dụ: Explainer Video",
    }),
    defineField({
      name: "categories",
      title: "Danh mục",
      type: "array",
      fieldset: "intro",
      description: "Hiện thành nhãn trên thẻ dự án và dùng để lọc ở trang Work.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "category" }] })],
    }),
    defineField({
      name: "cover",
      title: "Ảnh bìa",
      type: "media",
      fieldset: "intro",
      description: "Hiện ở trang Work và Selected Works. Có thể là clip ngắn: tự chạy, lặp lại, không có tiếng.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "hero",
      title: "Ảnh / video đầu trang",
      type: "media",
      fieldset: "intro",
      description: "Hình lớn ngay dưới tên dự án. Để trống thì dùng ảnh bìa.",
    }),
    defineField({
      name: "team",
      title: "Team",
      type: "array",
      fieldset: "details",
      of: [
        defineArrayMember({
          type: "object",
          name: "member",
          title: "Thành viên",
          fields: [
            defineField({ name: "name", title: "Tên", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "role", title: "Vai trò", type: "string" }),
          ],
          preview: { select: { title: "name", subtitle: "role" } },
        }),
      ],
    }),
    defineField({ name: "client", title: "Client", type: "string", fieldset: "details" }),
    defineField({
      name: "industry",
      title: "Industry",
      type: "array",
      fieldset: "details",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "service",
      title: "Service",
      type: "array",
      fieldset: "details",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({ name: "challenge", title: "Challenge", type: "text", rows: 5, fieldset: "details" }),
    defineField({ name: "solution", title: "Solution", type: "text", rows: 5, fieldset: "details" }),
    defineField({
      name: "content",
      title: "3. Nội dung bài: ảnh, video, chữ",
      type: "array",
      description:
        "Bấm “Thêm phần tử…” để chọn khối: ảnh/video toàn ngang, 2 ảnh cạnh nhau, bộ sưu tập, đoạn chữ. Kéo biểu tượng ⋮⋮ để đổi thứ tự. Trong “Xem trực quan” có thể kéo các khối ngay trên trang.",
      options: {
        // The add button shows a picture of each block, not just its name.
        insertMenu: {
          views: [{ name: "grid", previewImageUrl: (type) => `/sanity/blocks/${type}.svg` }, { name: "list" }],
        },
      },
      of: [
        defineArrayMember({ type: "mediaFull" }),
        defineArrayMember({ type: "mediaPair" }),
        defineArrayMember({ type: "gallery" }),
        defineArrayMember({ type: "textSection" }),
      ],
    }),
    defineField({
      name: "hidden",
      title: "Ẩn khỏi site",
      type: "boolean",
      fieldset: "advanced",
      description: "Bật để tạm ẩn dự án mà không cần xoá.",
      initialValue: false,
    }),
    defineField({
      name: "seoDescription",
      title: "Mô tả khi chia sẻ link / trên Google",
      type: "text",
      rows: 3,
      fieldset: "advanced",
      validation: (rule) => rule.max(200).warning("Nên dưới 200 ký tự."),
    }),
    defineField({
      name: "seoImage",
      title: "Ảnh khi chia sẻ link",
      type: "image",
      fieldset: "advanced",
      description: "Để trống thì dùng ảnh bìa.",
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "subtitle", media: "cover.image", hidden: "hidden" },
    prepare: ({ title, subtitle, media, hidden }) => ({
      title: title || "Dự án chưa đặt tên",
      subtitle: [hidden ? "Đang ẩn" : null, subtitle].filter(Boolean).join(" · "),
      media: media ?? ProjectsIcon,
    }),
  },
});
