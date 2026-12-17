import { type Block, blockEditAttribute, blockPath, type Media } from "@/lib/content";

import { EditSpot } from "./EditSpot";
import { MediaFrame, mediaRatio } from "./Media";
import s from "./starling.module.css";

const HALF = "(max-width: 700px) 100vw, 48vw";
const FULL = "(max-width: 700px) 100vw, 96vw";

/** A block's picture, or in the admin preview a spot to pick it when it is still missing. */
function Slot({
  media,
  sizes,
  project,
  path,
}: {
  media: Media | undefined;
  sizes: string;
  project?: string;
  path: string;
}) {
  if (media) return <MediaFrame media={media} sizes={sizes} />;
  if (!project) return null;
  return <EditSpot project={project} path={path} label="Chưa có ảnh / video. Bấm vào đây để chọn." />;
}

/** One block. `project` is set in the admin preview only (the project's id). */
function BlockView({ block, project }: { block: Block; project?: string }) {
  const path = blockPath(block.key);
  switch (block.type) {
    case "mediaFull":
      return <Slot media={block.media} sizes={FULL} project={project} path={`${path}.media`} />;

    case "mediaPair":
      return (
        <div className={s.blockPair}>
          <Slot media={block.left} sizes={HALF} project={project} path={`${path}.left`} />
          <Slot media={block.right} sizes={HALF} project={project} path={`${path}.right`} />
        </div>
      );

    case "gallery": {
      if (!block.items.length) {
        return project ? (
          <EditSpot
            project={project}
            path={`${path}.items`}
            label="Bộ sưu tập chưa có ảnh. Bấm vào đây, rồi kéo nhiều ảnh, video vào cùng lúc."
          />
        ) : null;
      }
      if (block.layout === "rows") {
        return (
          <div className={s.blockRows}>
            {block.items.map((media, i) => (
              <div key={i} className={s.rowItem} style={{ "--r": mediaRatio(media) } as React.CSSProperties}>
                <MediaFrame media={media} sizes={HALF} />
              </div>
            ))}
          </div>
        );
      }
      const columns = Math.min(Math.max(block.columns, 1), 4);
      return (
        <div
          className={s.blockGrid}
          style={{ "--cols": columns, "--mcols": columns > 2 ? 2 : 1 } as React.CSSProperties}
        >
          {block.items.map((media, i) => (
            <MediaFrame key={i} media={media} sizes={`(max-width: 700px) 100vw, ${Math.round(96 / columns)}vw`} />
          ))}
        </div>
      );
    }

    case "textSection":
      if (!block.heading && !block.paragraphs.length) {
        return project ? (
          <div className={`${s.caseText} ${s.blockText}`}>
            <EditSpot project={project} path={`${path}.body`} label="Đoạn chữ còn trống. Bấm vào đây để viết." kind="line" />
          </div>
        ) : null;
      }
      return (
        <div className={`${s.caseText} ${s.blockText}`}>
          <section className={s.caseBlock}>
            {block.heading && <h2 className={s.metaLabel}>{block.heading}</h2>}
            {block.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        </div>
      );
  }
}

/**
 * The owner's blocks of a project page, with fixed spacing between them.
 * In the admin preview (`editProject` set) each block can be dragged, duplicated or removed on
 * the page, unfinished blocks show where their pictures go, and an empty project shows one spot
 * to add the first block.
 */
export function Blocks({ blocks, editProject }: { blocks: Block[]; editProject?: string }) {
  if (!blocks.length) {
    if (!editProject) return null;
    return (
      <div className={s.blocks}>
        <EditSpot
          project={editProject}
          path="content"
          label="Bài chưa có nội dung. Bấm vào đây để thêm ảnh, video hoặc chữ."
        />
      </div>
    );
  }
  return (
    <div className={s.blocks}>
      {blocks.map((block) => (
        <div key={block.key} data-sanity={editProject ? blockEditAttribute(editProject, block.key) : undefined}>
          <BlockView block={block} project={editProject} />
        </div>
      ))}
    </div>
  );
}
