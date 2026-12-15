import { TagIcon } from "@sanity/icons/Tag";
import { UsersIcon } from "@sanity/icons/Users";
import { orderRankField, orderRankOrdering } from "@sanity/orderable-document-list";
import { defineField, defineType } from "sanity";

export const category = defineType({
  name: "category",
  title: "Danh mục",
  type: "document",
  icon: TagIcon,
  orderings: [orderRankOrdering],
  fields: [
    orderRankField({ type: "category" }),
    defineField({ name: "title", title: "Tên", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "slug",
      title: "Đường dẫn",
      type: "slug",
      description: "Dùng trong địa chỉ bộ lọc, ví dụ /work?category=illustration. Bấm Generate.",
      options: { source: "title", maxLength: 60 },
      validation: (rule) => rule.required(),
    }),
  ],
});

export const client = defineType({
  name: "client",
  title: "Khách hàng",
  type: "document",
  icon: UsersIcon,
  fields: [
    defineField({ name: "name", title: "Tên", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "image",
      description: "PNG hoặc SVG nền trong suốt, logo màu đen.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "logoSize",
      title: "Cỡ logo",
      type: "string",
      description: "Logo vuông hoặc nhiều dòng chữ nên để Lớn, logo dài một dòng để Nhỏ.",
      options: {
        list: [
          { title: "Nhỏ", value: "sm" },
          { title: "Vừa", value: "md" },
          { title: "Lớn", value: "lg" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "md",
    }),
  ],
  preview: { select: { title: "name", media: "logo" } },
});
