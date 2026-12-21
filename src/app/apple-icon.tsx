import { ImageResponse } from "next/og";

import { loadBrandFonts } from "@/lib/og-fonts";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default async function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b0c",
          fontFamily: "Sora",
          fontWeight: 700,
          fontSize: 68,
          letterSpacing: "-0.05em",
          color: "#f4f4f1",
        }}
      >
        dag<span style={{ color: "#5b8cff" }}>.</span>
      </div>
    ),
    { ...size, fonts: await loadBrandFonts() },
  );
}
