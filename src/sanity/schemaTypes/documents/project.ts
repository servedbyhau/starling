import { ProjectsIcon } from "@sanity/icons/Projects";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineArrayMember, defineField, defineType, getPublishedId, type SlugValue } from "sanity";

import { apiVersion } from "../../env";

export const project = defineType({
  name: "project",
  title: "Dự án",
  type: "document",
  icon: ProjectsIcon,
  groups: [
    { name: "main", title: "Thông tin chính", default: true },
    { name: "details", title: "Thông tin dự án" },
    { name: "content", title: "Nội dung" },
    { name: "seo", title: "SEO" },
  ],
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "project" }),
    defineField({
      name: "title",
      title: "Tên dự án",
      type: "string",
      group: "main",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Đường dẫn",
      type: "slug",
      group: "main",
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
      group: "main",
      description: "Dòng nhỏ cạnh tên ở đầu trang dự án, ví dụ: Explainer Video",
    }),
    defineField({
      name: "categories",
      title: "Danh mục",
      type: "array",
      group: "main",
      description: "Hiện thành nhãn trên thẻ dự án và dùng để lọc ở trang Work.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "category" }] })],
    }),
    defineField({
      name: "cover",
      title: "Ảnh bìa",
      type: "media",
      group: "main",
      description: "Hiện ở trang Work và Selected Works. Có thể là clip ngắn: tự chạy, lặp lại, không có tiếng.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "hero",
      title: "Ảnh / video đầu trang",
      type: "media",
      group: "main",
      description: "Hình lớn ngay dưới tên dự án. Để trống thì dùng ảnh bìa.",
    }),
    defineField({
      name: "hidden",
      title: "Ẩn khỏi site",
      type: "boolean",
      group: "main",
      description: "Bật để tạm ẩn dự án mà không cần xoá.",
      initialValue: false,
    }),
    defineField({
      name: "team",
      title: "Team",
      type: "array",
      group: "details",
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
    defineField({ name: "client", title: "Client", type: "string", group: "details" }),
    defineField({
      name: "industry",
      title: "Industry",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "service",
      title: "Service",
      type: "array",
      group: "details",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({ name: "challenge", title: "Challenge", type: "text", rows: 5, group: "details" }),
    defineField({ name: "solution", title: "Solution", type: "text", rows: 5, group: "details" }),
    defineField({
      name: "content",
      title: "Các khối nội dung",
      type: "array",
      group: "content",
      description:
        "Thêm khối bằng nút “Thêm phần tử…”, kéo biểu tượng ⋮⋮ để đổi thứ tự. Mở tab “Xem trực quan” để thấy trang thay đổi ngay khi sửa.",
      of: [
        defineArrayMember({ type: "mediaFull" }),
        defineArrayMember({ type: "mediaPair" }),
        defineArrayMember({ type: "gallery" }),
        defineArrayMember({ type: "textSection" }),
      ],
    }),
    defineField({
      name: "seoDescription",
      title: "Mô tả khi chia sẻ link / trên Google",
      type: "text",
      rows: 3,
      group: "seo",
      validation: (rule) => rule.max(200).warning("Nên dưới 200 ký tự."),
    }),
    defineField({
      name: "seoImage",
      title: "Ảnh khi chia sẻ link",
      type: "image",
      group: "seo",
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
