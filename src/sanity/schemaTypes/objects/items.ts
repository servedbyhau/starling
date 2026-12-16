import { ImageIcon } from "@sanity/icons/Image";
import { PlayIcon } from "@sanity/icons/Play";
import { defineArrayMember, defineField, defineType, type FileValue } from "sanity";

import { PLAYBACK_OPTIONS, type Playback, VIDEO_ACCEPT, VIDEO_HELP, videoSizeWarning } from "./media";

/*
 * Items of a gallery or of the Playground. Unlike the single "Ảnh / video" field, each item is
 * itself an image or a video file, so the admin can take many files at once: dropping 20
 * pictures on the list adds 20 items, each uploaded and ready for its alt text.
 */

const altField = defineField({
  name: "alt",
  title: "Mô tả ngắn (alt)",
  type: "string",
  description: "Mô tả nội dung, dành cho người khiếm thị và Google.",
  validation: (rule) => rule.required().warning("Nên có mô tả ngắn."),
});

const captionField = defineField({
  name: "caption",
  title: "Chú thích (tuỳ chọn)",
  type: "string",
  description: "Hiện nhỏ bên dưới.",
});

export const imageItem = defineType({
  name: "imageItem",
  title: "Ảnh",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [altField, captionField],
  preview: {
    select: { media: "asset", alt: "alt", filename: "asset.originalFilename" },
    prepare: ({ media, alt, filename }) => ({ title: alt || filename || "Ảnh", subtitle: "Ảnh", media }),
  },
});

export const videoItem = defineType({
  name: "videoItem",
  title: "Video",
  type: "file",
  icon: PlayIcon,
  description: VIDEO_HELP,
  options: { accept: VIDEO_ACCEPT },
  fields: [
    defineField({
      name: "poster",
      title: "Ảnh bìa",
      type: "image",
      options: { hotspot: true },
      description: "Hiện trước khi video chạy. Nên có để ô không bị trống lúc video đang tải.",
    }),
    defineField({
      name: "playback",
      title: "Cách phát video",
      type: "string",
      options: { list: PLAYBACK_OPTIONS, layout: "radio" },
      initialValue: "loop",
    }),
    altField,
    captionField,
  ],
  validation: (rule) =>
    rule
      .custom<FileValue & { playback?: Playback }>((value, context) =>
        videoSizeWarning(value?.asset?._ref, value?.playback, context),
      )
      .warning(),
  preview: {
    select: { poster: "poster", alt: "alt", filename: "asset.originalFilename", playback: "playback" },
    prepare: ({ poster, alt, filename, playback }) => ({
      title: alt || filename || "Video",
      subtitle: playback === "player" ? "Video có nút play" : "Clip lặp",
      media: poster ?? PlayIcon,
    }),
  },
});

/** Members of a list that takes many pictures and clips at once. */
export const mediaItemMembers = [defineArrayMember({ type: "imageItem" }), defineArrayMember({ type: "videoItem" })];
