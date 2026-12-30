import { ImageResponse } from "next/og";

export const alt = "KeyDown: practice the keys you actually miss";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const KEYS = ["n", "i", "g", "h", "t"];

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
        background: "#111827",
        color: "#f9fafb",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40 }}>
        <span>KeyDown</span>
        <span style={{ color: "#9ca3af" }}>keydown.io</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 96 }}>
        <span>Practice the keys</span>
        <div style={{ display: "flex" }}>
          <span>you</span>
          <span style={{ color: "#00bc7d", marginLeft: 26 }}>actually miss</span>
        </div>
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
              borderRadius: 14,
              border: "3px solid #00bc7d",
              fontSize: 40,
            }}
          >
            {key}
          </div>
        ))}
        <span style={{ marginLeft: 22, fontSize: 34, color: "#9ca3af" }}>
          Free adaptive typing trainer
        </span>
      </div>
    </div>,
    size,
  );
}
