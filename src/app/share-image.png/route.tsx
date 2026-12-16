import { ImageResponse } from "next/og";

/** Built once at build time; the picture does not depend on any request. */
export const dynamic = "force-static";

const SIZE = { width: 1200, height: 630 };

/**
 * The default link-preview picture (Facebook, Zalo, Messenger, LinkedIn, X…), used when the
 * admin has no "share image" set in the general settings. Drawn in the site's colours.
 */
export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "#7894f8",
        color: "#000",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            background: "#191919",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ width: 24, height: 24, borderRadius: 12, background: "#7894f8" }} />
        </div>
        <div style={{ fontSize: 40, letterSpacing: 2 }}>STARLING</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -3, maxWidth: 980 }}>
          Illustrator, Motion &amp; Graphic Designer
        </div>
        <div style={{ fontSize: 32, opacity: 0.6 }}>Ho Chi Minh City, Vietnam</div>
      </div>
    </div>,
    SIZE,
  );
}
