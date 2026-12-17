"use client";

/*
 * Buttons drawn over the page in the admin's "Xem trực quan" tab (never on the public site):
 * on each block of a project, a Vietnamese toolbar (move up, move down, duplicate, delete) and
 * "+ Thêm khối" buttons above and below it; on an empty project, buttons to add the first block.
 * Each button edits the project's draft, as the form next to the page would.
 */
import { at, insert, type NodePatchList, remove, set, truncate } from "@sanity/mutate";
import { useDocuments } from "@sanity/visual-editing/react";
import {
  defineOverlayComponent,
  defineOverlayComponents,
  type OverlayComponent,
  PointerEvents,
} from "@sanity/visual-editing/unstable_overlay-components";
import { type CSSProperties, useState } from "react";

/** The block types, with the values a new block starts with (the form's initial values). */
const BLOCK_TYPES = [
  { type: "mediaFull", title: "Ảnh / video toàn ngang", start: {} },
  { type: "mediaPair", title: "2 ảnh / video cạnh nhau", start: {} },
  { type: "gallery", title: "Bộ sưu tập", start: { layout: "grid", columns: 2 } },
  { type: "textSection", title: "Đoạn chữ", start: {} },
] as const;

type BlockType = (typeof BLOCK_TYPES)[number]["type"];
type Item = { _key: string; _type: string } & Record<string, unknown>;

/** A random array key, like the ones the form makes. */
const newKey = () => Math.random().toString(36).slice(2, 14).padEnd(12, "0");

const newBlock = (type: BlockType): Item => {
  const { start } = BLOCK_TYPES.find((b) => b.type === type)!;
  return { _type: type, _key: newKey(), ...start };
};

/** `content[_key=="abc"]`, the path of one block on the page… */
const BLOCK_PATH = /^content\[_key=="([^"]+)"\]$/;
/** …and of anything inside it (a paragraph, a picture still to pick). */
const IN_BLOCK_PATH = /^content\[_key=="([^"]+)"\]\./;

/* ---------- Look (inline: the overlay is drawn outside the site's style sheets) ---------- */

const font = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const bar: CSSProperties = {
  display: "flex",
  gap: 2,
  padding: 3,
  borderRadius: 10,
  background: "rgb(22 24 29 / 0.94)",
  boxShadow: "0 6px 20px rgb(0 0 0 / 0.35)",
  fontFamily: font,
  fontSize: 13,
  lineHeight: 1,
};

const button: CSSProperties = {
  padding: "8px 11px",
  border: 0,
  borderRadius: 7,
  background: "transparent",
  color: "#ffffff",
  font: "inherit",
  cursor: "pointer",
  whiteSpace: "nowrap",
};

const addButton: CSSProperties = {
  ...button,
  padding: "8px 14px",
  borderRadius: 999,
  background: "#3b5bdb",
  boxShadow: "0 4px 14px rgb(0 0 0 / 0.35)",
  fontFamily: font,
  fontSize: 13,
  fontWeight: 600,
};

/** A hover-lit button of the toolbar. */
function ToolButton({
  label,
  onClick,
  tone,
  title,
}: {
  label: string;
  onClick: () => void;
  tone?: "danger" | "primary";
  title?: string;
}) {
  const [hover, setHover] = useState(false);
  const background =
    tone === "danger" ? (hover ? "#c92a2a" : "#e03131") : hover ? "rgb(255 255 255 / 0.14)" : "transparent";
  return (
    <button
      type="button"
      title={title}
      style={{ ...button, background }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      {label}
    </button>
  );
}

/** The four block types as picture cards; picking one calls `onPick`. */
function BlockMenu({ onPick, onClose, title }: { onPick: (type: BlockType) => void; onClose?: () => void; title: string }) {
  return (
    <div
      style={{
        width: 460,
        maxWidth: "calc(100vw - 24px)",
        padding: 14,
        borderRadius: 12,
        background: "#ffffff",
        color: "#16181d",
        boxShadow: "0 16px 40px rgb(0 0 0 / 0.4)",
        fontFamily: font,
        fontSize: 13,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <b style={{ fontSize: 14 }}>{title}</b>
        {onClose && (
        <button
          type="button"
          style={{ ...button, color: "#5b616e", padding: "6px 8px" }}
          onClick={(event) => {
            event.stopPropagation();
            onClose();
          }}
        >
          Đóng
        </button>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
        {BLOCK_TYPES.map((block) => (
          <button
            key={block.type}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onPick(block.type);
            }}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              padding: 6,
              border: "1px solid #e3e6eb",
              borderRadius: 8,
              background: "#ffffff",
              color: "#16181d",
              font: "inherit",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a tiny static picture inside the admin overlay */}
            <img src={`/sanity/blocks/${block.type}.svg`} alt="" style={{ width: "100%", borderRadius: 4 }} />
            {block.title}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Toolbar and "+ Thêm khối" buttons on one block of a project (shown while it is hovered).
 * `compact`: over something inside the block, only the toolbar, acting on the whole block.
 */
const BlockTools: OverlayComponent<{ compact?: boolean }> = ({ node, element, compact }) => {
  // A "pick a picture / write here" spot often fills its whole block, so it keeps the + buttons.
  const withAdd = !compact || element.hasAttribute("data-edit-spot");
  const { getDocument } = useDocuments();
  const [menu, setMenu] = useState<"before" | "after" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const key = (BLOCK_PATH.exec(node.path) ?? IN_BLOCK_PATH.exec(node.path))?.[1];
  if (!key) return null;
  const doc = getDocument(node.id);

  /** Edits the content list, given the blocks and this block's place in them. */
  const edit = (make: (content: Item[], index: number) => NodePatchList) =>
    doc.patch(async ({ getSnapshot }) => {
      const content = ((await getSnapshot())?.content ?? []) as Item[];
      const index = content.findIndex((item) => item._key === key);
      return index === -1 ? [] : make(content, index);
    });

  const moveUp = () =>
    edit((content, i) =>
      i === 0 ? [] : [at("content", truncate(i, i + 1)), at("content", insert(content[i], "before", { _key: content[i - 1]._key }))],
    );
  const moveDown = () =>
    edit((content, i) =>
      i === content.length - 1
        ? []
        : [at("content", truncate(i, i + 1)), at("content", insert(content[i], "after", { _key: content[i + 1]._key }))],
    );
  const duplicate = () =>
    edit((content, i) => [at("content", insert({ ...structuredClone(content[i]), _key: newKey() }, "after", { _key: key }))]);
  const removeBlock = () => edit(() => [at("content", remove({ _key: key }))]);
  const add = (type: BlockType, position: "before" | "after") => {
    setMenu(null);
    edit(() => [at("content", insert(newBlock(type), position, { _key: key }))]);
  };

  const edgeButton = (position: "before" | "after") => (
    <div
      style={{
        position: "absolute",
        left: "50%",
        [position === "before" ? "top" : "bottom"]: 0,
        transform: `translate(-50%, ${position === "before" ? "-50%" : "50%"})`,
      }}
    >
      <PointerEvents>
        <button
          type="button"
          style={addButton}
          onClick={(event) => {
            event.stopPropagation();
            setMenu(menu === position ? null : position);
          }}
        >
          + Thêm khối {position === "before" ? "phía trên" : "phía dưới"}
        </button>
      </PointerEvents>
    </div>
  );

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 10, right: 10 }}>
        <PointerEvents>
          {confirmDelete ? (
            <div style={bar}>
              <span style={{ ...button, cursor: "default" }}>Xoá khối này?</span>
              <ToolButton label="Xoá" tone="danger" onClick={() => { setConfirmDelete(false); removeBlock(); }} />
              <ToolButton label="Thôi" onClick={() => setConfirmDelete(false)} />
            </div>
          ) : (
            <div style={bar}>
              {compact && <span style={{ ...button, cursor: "default", opacity: 0.7 }}>Cả khối:</span>}
              <ToolButton label="↑ Lên" title="Đưa khối này lên trên một bậc" onClick={moveUp} />
              <ToolButton label="↓ Xuống" title="Đưa khối này xuống dưới một bậc" onClick={moveDown} />
              <ToolButton label="Nhân bản" title="Tạo một bản sao ngay bên dưới" onClick={duplicate} />
              <ToolButton label="Xoá" title="Xoá khối này" onClick={() => setConfirmDelete(true)} />
            </div>
          )}
        </PointerEvents>
      </div>
      {withAdd && edgeButton("before")}
      {withAdd && edgeButton("after")}
      {menu && withAdd && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            [menu === "before" ? "top" : "bottom"]: 28,
          }}
        >
          <PointerEvents>
            <BlockMenu
              title={menu === "before" ? "Thêm khối phía trên" : "Thêm khối phía dưới"}
              onPick={(type) => add(type, menu)}
              onClose={() => setMenu(null)}
            />
          </PointerEvents>
        </div>
      )}
    </div>
  );
};

/** On a project with no blocks yet: pick the first block. */
const FirstBlock: OverlayComponent = ({ node }) => {
  const { getDocument } = useDocuments();
  const doc = getDocument(node.id);
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <PointerEvents>
        <BlockMenu
          title="Thêm khối đầu tiên"
          onPick={(type) => doc.patch(() => [at("content", set([newBlock(type)]))])}
        />
      </PointerEvents>
    </div>
  );
};

/** Which buttons go on which part of the page. */
export const editOverlays = defineOverlayComponents((context) => {
  const { node } = context;
  if (node.type !== "project") return undefined;
  if (node.path === "content") return FirstBlock;
  if (BLOCK_PATH.test(node.path)) return BlockTools;
  if (IN_BLOCK_PATH.test(node.path)) return defineOverlayComponent(BlockTools, { compact: true });
  return undefined;
});
