import { ImageResponse } from "next/og";

export const alt = "KeyDown: learn your new keyboard or layout";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const KEYS = ["e", "t", "a", "o", "i", "n"];

/* The preview card that chats and social networks show for a shared link. */
export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#0e0f11",
        color: "#ededee",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40 }}>
        <span>KeyDown</span>
        <span style={{ color: "#9a9ba0" }}>keydown.io</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 96 }}>
        <span>Learn your new</span>
        <span>keyboard or layout</span>
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        {KEYS.map((key, index) => (
          <div
            key={index}
            style={{
              width: 76,
              height: 76,
              marginRight: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 10,
              background: index === KEYS.length - 1 ? "#5adba4" : "#28292d",
              color: index === KEYS.length - 1 ? "#02180e" : "#ededee",
              fontSize: 40,
            }}
          >
            {key}
          </div>
        ))}
        <span style={{ marginLeft: 22, fontSize: 34, color: "#9a9ba0" }}>
          Free typing trainer
        </span>
      </div>
    </div>,
    size,
  );
}
