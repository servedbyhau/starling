import { ImageIcon } from "@sanity/icons/Image";
import { PlayIcon } from "@sanity/icons/Play";
import { defineField, defineType, type FileValue, type ImageValue, type ValidationContext } from "sanity";

import { apiVersion } from "../../env";

const MB = 1024 * 1024;
/** Above these sizes the admin warns: big files eat the monthly bandwidth of the Free plan. */
const LIMITS = { loop: 5 * MB, player: 60 * MB } as const;

export type Playback = keyof typeof LIMITS;

/** Video choices shared by every place a video can go. */
export const PLAYBACK_OPTIONS = [
  { title: "Clip ngắn: tự chạy, lặp lại, không có tiếng", value: "loop" },
  { title: "Video có tiếng: tự chạy, người xem bấm nút loa để nghe", value: "player" },
];

/**
 * Fields whose playback is fixed, so the editor does not choose it:
 * the home showreel always plays with sound, project covers (inside links) never do.
 */
export function fixedPlayback(path: readonly unknown[] | undefined): Playback | undefined {
  if (path?.[0] === "showreel") return "player";
  if (path?.[0] === "cover") return "loop";
  return undefined;
}

export const VIDEO_ACCEPT = "video/mp4,video/webm";
export const VIDEO_HELP =
  "MP4 (H.264) hoặc WebM. Clip ngắn: 720p, dưới 5 MB. Video có tiếng: 1080p, dưới 60 MB.";

/**
 * Warns (never blocks) when an uploaded video is heavier than its kind should be.
 * `playback` is read where the video is: the media object, or the video item itself.
 */
export async function videoSizeWarning(
  assetRef: string | undefined,
  playback: Playback | undefined,
  context: ValidationContext,
) {
  if (!assetRef) return true;
  const size = await context
    .getClient({ apiVersion })
    .fetch<number | null>("*[_id == $ref][0].size", { ref: assetRef });
  const limit = LIMITS[fixedPlayback(context.path) ?? playback ?? "loop"];
  if (!size || size <= limit) return true;
  return `File nặng ${(size / MB).toFixed(1)} MB, nên dưới ${limit / MB} MB để site tải nhanh và không tốn băng thông.`;
}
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
      options: { accept: VIDEO_ACCEPT },
      description: VIDEO_HELP,
      validation: (rule) =>
        rule
          .custom<FileValue>((value, context) =>
            videoSizeWarning(value?.asset?._ref, (context.parent as MediaValue | undefined)?.playback, context),
          )
          .warning(),
    }),
    defineField({
      name: "playback",
      title: "Cách phát video",
      type: "string",
      options: {
        list: PLAYBACK_OPTIONS,
        layout: "radio",
      },
      initialValue: "loop",
      hidden: ({ parent, path }) => !(parent as MediaValue | undefined)?.video?.asset || !!fixedPlayback(path),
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
