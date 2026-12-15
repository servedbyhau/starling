import { ImageIcon } from "@sanity/icons/Image";
import { PlayIcon } from "@sanity/icons/Play";
import { defineField, defineType, type FileValue, type ImageValue } from "sanity";

import { apiVersion } from "../../env";

const MB = 1024 * 1024;
/** Above these sizes the admin warns: big files eat the monthly bandwidth of the Free plan. */
const LIMITS = { loop: 5 * MB, player: 60 * MB } as const;

type Playback = keyof typeof LIMITS;
export type MediaValue = {
  image?: ImageValue;
  video?: FileValue;
  playback?: Playback;
  alt?: string;
  caption?: string;
};

/** One picture or one video: the building brick of covers, blocks and galleries. */
export const media = defineType({
  name: "media",
  title: "Ảnh / video",
  type: "object",
  icon: ImageIcon,
  fields: [
    defineField({
      name: "image",
      title: "Ảnh",
      type: "image",
      options: { hotspot: true },
      description: "Nếu có video bên dưới, ảnh này là ảnh bìa hiện trước khi video chạy.",
    }),
    defineField({
      name: "video",
      title: "Video (tuỳ chọn)",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      description:
        "MP4 (H.264) hoặc WebM. Clip lặp: 720p, không tiếng, dưới 5 MB. Video dài: 1080p, dưới 60 MB.",
      validation: (rule) =>
        rule
          .custom<FileValue>(async (value, context) => {
            const ref = value?.asset?._ref;
            if (!ref) return true;
            const size = await context
              .getClient({ apiVersion })
              .fetch<number | null>("*[_id == $ref][0].size", { ref });
            const playback = (context.parent as MediaValue | undefined)?.playback ?? "loop";
            const limit = LIMITS[playback];
            if (!size || size <= limit) return true;
            return `File nặng ${(size / MB).toFixed(1)} MB, nên dưới ${limit / MB} MB để site tải nhanh và không tốn băng thông.`;
          })
          .warning(),
    }),
    defineField({
      name: "playback",
      title: "Cách phát video",
      type: "string",
      options: {
        list: [
          { title: "Tự chạy, lặp lại, không tiếng (clip ngắn)", value: "loop" },
          { title: "Có nút play và tiếng (video dài, showreel)", value: "player" },
        ],
        layout: "radio",
      },
      initialValue: "loop",
      hidden: ({ parent }) => !(parent as MediaValue | undefined)?.video?.asset,
    }),
    defineField({
      name: "alt",
      title: "Mô tả ngắn (alt)",
      type: "string",
      description: "Mô tả nội dung ảnh/video, dành cho người khiếm thị và Google.",
      validation: (rule) => rule.required().warning("Nên có mô tả ngắn."),
    }),
    defineField({
      name: "caption",
      title: "Chú thích (tuỳ chọn)",
      type: "string",
      description: "Hiện nhỏ bên dưới ảnh/video.",
    }),
  ],
  validation: (rule) =>
    rule.custom<MediaValue>((value) =>
      !value || value.image?.asset || value.video?.asset ? true : "Cần ít nhất một ảnh hoặc một video.",
    ),
  preview: {
    select: { image: "image", alt: "alt", video: "video.asset.originalFilename", playback: "playback" },
    prepare({ image, alt, video, playback }) {
      const kind = video ? (playback === "player" ? "Video có nút play" : "Clip lặp") : "Ảnh";
      return {
        title: alt || video || "Chưa có mô tả",
        subtitle: kind,
        media: image ?? (video ? PlayIcon : ImageIcon),
      };
    },
  },
});
