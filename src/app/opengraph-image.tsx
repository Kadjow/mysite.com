import { ImageResponse } from "next/og";

import { loadBrandFonts } from "@/lib/og-fonts";

export const alt = "dag. · Diogo Arthur Gulhak · Software que funciona no mundo real, não só na demo.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0b0b0c",
          color: "#f4f4f1",
          fontFamily: "Sora",
        }}
      >
        <div style={{ display: "flex", fontWeight: 700, fontSize: 44, letterSpacing: "-0.05em" }}>
          dag<span style={{ color: "#5b8cff" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexWrap: "wrap", fontWeight: 600, fontSize: 68, lineHeight: 1.08, letterSpacing: "-0.035em", maxWidth: 980 }}>
            <span>Software que funciona no mundo real,&nbsp;</span>
            <span style={{ color: "#5b8cff" }}>não só na demo.</span>
          </div>
          <div style={{ display: "flex", marginTop: 36, fontFamily: "Plex Mono", fontSize: 24, color: "#8e8e8a" }}>
            Diogo Arthur Gulhak · Engenheiro de software · devdag.com.br
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await loadBrandFonts() },
  );
}
