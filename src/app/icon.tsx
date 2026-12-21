import { ImageResponse } from "next/og";

import { loadBrandFonts } from "@/lib/og-fonts";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default async function Icon() {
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
          borderRadius: 14,
          fontFamily: "Sora",
          fontWeight: 700,
          fontSize: 26,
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
