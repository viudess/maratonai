import { ImageResponse } from "next/og";

export const alt = "Maratonaí: o que assistir e em qual streaming está";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Imagem() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0b0912", padding: 60 }}>
        <div style={{ display: "flex", flex: 1, background: "#00ba61", borderRadius: 48, paddingTop: 34, paddingRight: 34 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flex: 1,
              background: "#6100ff",
              borderRadius: 48,
              color: "white",
              padding: 64,
            }}
          >
            <div style={{ fontSize: 124, letterSpacing: -4 }}>Maratonaí</div>
            <div style={{ fontSize: 46, marginTop: 16 }}>O que assistir e em qual streaming está</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
