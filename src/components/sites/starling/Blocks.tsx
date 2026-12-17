import { type Block, blockEditAttribute } from "@/lib/content";

import { MediaFrame, mediaRatio } from "./Media";
import s from "./starling.module.css";

const HALF = "(max-width: 700px) 100vw, 48vw";
const FULL = "(max-width: 700px) 100vw, 96vw";

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "mediaFull":
      return <MediaFrame media={block.media} sizes={FULL} />;

    case "mediaPair":
      return (
        <div className={s.blockPair}>
          <MediaFrame media={block.left} sizes={HALF} />
          <MediaFrame media={block.right} sizes={HALF} />
        </div>
      );

    case "gallery": {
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
 * The owner's drag-and-drop blocks of a project page, with fixed spacing between them.
 * In the admin preview (`editProject` set) each block can be dragged, duplicated or removed on the page.
 */
export function Blocks({ blocks, editProject }: { blocks: Block[]; editProject?: string }) {
  if (!blocks.length) return null;
  return (
    <div className={s.blocks}>
      {blocks.map((block) => (
        <div key={block.key} data-sanity={editProject ? blockEditAttribute(editProject, block.key) : undefined}>
          <BlockView block={block} />
        </div>
      ))}
    </div>
  );
}
