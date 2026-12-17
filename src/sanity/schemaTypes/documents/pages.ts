import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { UserIcon } from "@sanity/icons/User";
import { defineArrayMember, defineField, defineType } from "sanity";

import { mediaItemMembers } from "../objects/items";

/* Pages with a fixed layout: only their content is edited. Each exists once (a "singleton"). */

const lines = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: "array",
    description: description ?? "Mỗi mục là một dòng. Kéo ⋮⋮ để đổi thứ tự.",
    of: [defineArrayMember({ type: "string" })],
  });

export const homePage = defineType({
  name: "homePage",
  title: "Trang chủ",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "hero", title: "Đầu trang", default: true },
    { name: "works", title: "Dự án & showreel" },
    { name: "contact", title: "Kêu gọi & khách hàng" },
  ],
  fields: [
    defineField({
      name: "heroTitle",
      title: "Tiêu đề lớn",
      type: "text",
      rows: 3,
      group: "hero",
      validation: (rule) => rule.required(),
    }),
    { ...lines("motto", "Motto"), group: "hero" },
    { ...lines("roles", "Vai trò", "Mỗi mục là một dòng, ví dụ: Creative Designer /"), group: "hero" },
    { ...lines("services", "Dịch vụ"), group: "hero" },
    defineField({
      name: "showreel",
      title: "Showreel",
      type: "media",
      group: "works",
      description: "Ảnh hoặc video lớn dưới phần đầu trang. Video tự chạy, người xem bấm nút loa để nghe tiếng.",
    }),
    defineField({
      name: "selectedWorks",
      title: "Selected Works",
      type: "array",
      group: "works",
      description: "Chọn dự án hiện ở trang chủ và kéo để sắp thứ tự. Để trống thì hiện tất cả.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "project" }] })],
      validation: (rule) => rule.unique(),
    }),
    {
      ...lines(
        "ctaLines",
        "Câu kêu gọi",
        "Mỗi mục là một dòng. Đặt chữ giữa hai dấu * để in nghiêng, ví dụ: Let’s *co-create*",
      ),
      group: "contact",
    },
    defineField({
      name: "ctaButton",
      title: "Chữ trên nút",
      type: "string",
      group: "contact",
      initialValue: "Start a project",
    }),
    defineField({
      name: "clients",
      title: "Selected Clients",
      type: "array",
      group: "contact",
      description: "Chọn khách hàng hiện ở trang chủ và kéo để sắp thứ tự.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "client" }] })],
      validation: (rule) => rule.unique(),
    }),
  ],
  preview: { prepare: () => ({ title: "Trang chủ" }) },
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "title", title: "Tiêu đề lớn", type: "text", rows: 2, validation: (rule) => rule.required() }),
    defineField({ name: "name", title: "Tên", type: "string", initialValue: "Starling" }),
    lines("roles", "Vai trò"),
    defineField({
      name: "columns",
      title: "Các cột giới thiệu",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "column",
          title: "Cột",
          fields: [
            defineField({ name: "title", title: "Tiêu đề", type: "string", description: "Ví dụ: 01 — Introduction" }),
            defineField({
              name: "body",
              title: "Nội dung",
              type: "text",
              rows: 8,
              description: "Để một dòng trống giữa các đoạn.",
            }),
          ],
          preview: { select: { title: "title", subtitle: "body" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "About" }) },
});

export const playgroundPage = defineType({
  name: "playgroundPage",
  title: "Playground",
  type: "document",
  icon: SparklesIcon,
  fields: [
    defineField({ name: "title", title: "Tiêu đề lớn", type: "text", rows: 2, validation: (rule) => rule.required() }),
    defineField({ name: "intro", title: "Lời giới thiệu", type: "text", rows: 4 }),
    defineField({
      name: "items",
      title: "Tác phẩm",
      type: "array",
      description: "Kéo nhiều ảnh hoặc clip từ máy thả vào đây để thêm một lần. Kéo các ô để đổi thứ tự.",
      of: mediaItemMembers,
      options: { layout: "grid" },
    }),
  ],
  preview: { prepare: () => ({ title: "Playground" }) },
});

export const settings = defineType({
  name: "settings",
  title: "Cài đặt chung",
  type: "document",
  icon: CogIcon,
  fieldsets: [
    {
      name: "menu",
      title: "Menu trên site",
      description:
        "Work và About luôn hiện. Ẩn một trang thì nó biến khỏi menu, khỏi site và khỏi Google.",
    },
  ],
  fields: [
    defineField({
      name: "siteName",
      title: "Tên site",
      type: "string",
      initialValue: "Starling",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "email",
      title: "Email liên hệ",
      type: "string",
      description: "Dùng cho nút Contact, Start a project và footer.",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "location",
      title: "Địa điểm",
      type: "string",
      description: "Ví dụ: Ho Chi Minh City, Vietnam",
    }),
    defineField({
      name: "timeZone",
      title: "Múi giờ cho đồng hồ",
      type: "string",
      initialValue: "Asia/Ho_Chi_Minh",
      description: "Mã múi giờ chuẩn, ví dụ Asia/Ho_Chi_Minh, Europe/London.",
      validation: (rule) =>
        rule.custom((value) => {
          if (!value) return true;
          try {
            new Intl.DateTimeFormat("en", { timeZone: value });
            return true;
          } catch {
            return "Múi giờ không hợp lệ.";
          }
        }),
    }),
    defineField({
      name: "socials",
      title: "Mạng xã hội",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "social",
          title: "Liên kết",
          fields: [
            defineField({
              name: "label",
              title: "Tên",
              type: "string",
              description: "Ví dụ: Instagram",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "Địa chỉ",
              type: "url",
              validation: (rule) => rule.required().uri({ scheme: ["https", "http"] }),
            }),
          ],
          preview: { select: { title: "label", subtitle: "url" } },
        }),
      ],
    }),
    defineField({
      name: "hidePlayground",
      title: "Ẩn trang Playground",
      type: "boolean",
      fieldset: "menu",
      initialValue: false,
    }),
    defineField({
      name: "hideBlogs",
      title: "Ẩn trang Blogs",
      type: "boolean",
      fieldset: "menu",
      initialValue: false,
      description: 'Trang Blogs hiện chỉ ghi "Coming soon". Bật lên để ẩn cho đến khi có bài viết.',
    }),
    defineField({
      name: "seoDescription",
      title: "Mô tả site (Google, chia sẻ link)",
      type: "text",
      rows: 3,
      validation: (rule) => rule.max(200).warning("Nên dưới 200 ký tự."),
    }),
    defineField({ name: "seoImage", title: "Ảnh mặc định khi chia sẻ link", type: "image" }),
  ],
  preview: { prepare: () => ({ title: "Cài đặt chung" }) },
});
