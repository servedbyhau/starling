import { ImagesIcon } from "@sanity/icons/Images";
import { SplitHorizontalIcon } from "@sanity/icons/SplitHorizontal";
import { SquareIcon } from "@sanity/icons/Square";
import { TextIcon } from "@sanity/icons/Text";
import { defineField, defineType } from "sanity";

import { mediaItemMembers } from "../objects/items";

/*
 * The four blocks a project page is built from. Measured on gydient.com's 14 projects, these
 * cover every layout used there. Spacing between blocks is fixed in code, the same on every page.
 */

export const mediaFull = defineType({
  name: "mediaFull",
  title: "Media toàn ngang",
  type: "object",
  icon: SquareIcon,
  fields: [defineField({ name: "media", title: "Ảnh / video", type: "media", validation: (rule) => rule.required() })],
  preview: {
    select: { image: "media.image", alt: "media.alt", video: "media.video.asset.originalFilename" },
    prepare: ({ image, alt, video }) => ({
      title: alt || video || "Media toàn ngang",
      subtitle: `Media toàn ngang${video ? " · video" : ""}`,
      media: image ?? SquareIcon,
    }),
  },
});

export const mediaPair = defineType({
  name: "mediaPair",
  title: "2 media cạnh nhau",
  type: "object",
  icon: SplitHorizontalIcon,
  fields: [
    defineField({ name: "left", title: "Bên trái", type: "media", validation: (rule) => rule.required() }),
    defineField({ name: "right", title: "Bên phải", type: "media", validation: (rule) => rule.required() }),
  ],
  preview: {
    select: { image: "left.image", left: "left.alt", right: "right.alt" },
    prepare: ({ image, left, right }) => ({
      title: [left, right].filter(Boolean).join(" · ") || "2 media cạnh nhau",
      subtitle: "2 media cạnh nhau",
      media: image ?? SplitHorizontalIcon,
    }),
  },
});

export const gallery = defineType({
  name: "gallery",
  title: "Bộ sưu tập",
  type: "object",
  icon: ImagesIcon,
  fields: [
    defineField({
      name: "layout",
      title: "Kiểu xếp",
      type: "string",
      options: {
        list: [
          { title: "Lưới: các ô cùng kích thước", value: "grid" },
          { title: "Hàng canh đều: giữ tỉ lệ từng ảnh, mỗi hàng cao bằng nhau", value: "rows" },
        ],
        layout: "radio",
      },
      initialValue: "grid",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "columns",
      title: "Số cột",
      type: "number",
      options: { list: [1, 2, 3, 4], layout: "radio", direction: "horizontal" },
      initialValue: 2,
      hidden: ({ parent }) => (parent as { layout?: string } | undefined)?.layout === "rows",
    }),
    defineField({
      name: "items",
      title: "Ảnh / video",
      type: "array",
      description: "Kéo nhiều ảnh hoặc video từ máy thả vào đây để thêm một lần. Kéo các ô để đổi thứ tự.",
      of: mediaItemMembers,
      options: { layout: "grid" },
      validation: (rule) => rule.required().min(2),
    }),
  ],
  preview: {
    select: { image: "items.0", poster: "items.0.poster", layout: "layout", columns: "columns", items: "items" },
    prepare: ({ image, poster, layout, columns, items }) => ({
      title: `Bộ sưu tập · ${Array.isArray(items) ? items.length : 0} mục`,
      subtitle: layout === "rows" ? "Hàng canh đều" : `Lưới ${columns ?? 2} cột`,
      // A video item shows its poster; an image item is the picture itself.
      media: poster ?? (image?.asset ? image : ImagesIcon),
    }),
  },
});

export const textSection = defineType({
  name: "textSection",
  title: "Đoạn chữ",
  type: "object",
  icon: TextIcon,
  fields: [
    defineField({ name: "heading", title: "Tiêu đề nhỏ", type: "string", description: "Ví dụ: Brand Identity" }),
    defineField({
      name: "body",
      title: "Nội dung",
      type: "text",
      rows: 6,
      description: "Để một dòng trống giữa các đoạn.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { heading: "heading", body: "body" },
    prepare: ({ heading, body }) => ({ title: heading || "Đoạn chữ", subtitle: body, media: TextIcon }),
  },
});

export const blockTypes = [mediaFull, mediaPair, gallery, textSection];
