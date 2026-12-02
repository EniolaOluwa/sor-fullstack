import { ImageResponse } from "next/og";
import { DLCF_LOGO_DATA_URI } from "@/features/testimony/logo-data";

export const alt = "Testimony — DLCF Lugbe. Share what God has done.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social card for link previews (WhatsApp, X, Facebook, LinkedIn). */
export default function TestimonyOpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: "#101014",
          padding: "60px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img
            src={DLCF_LOGO_DATA_URI}
            width={84}
            height={84}
            alt=""
            style={{ borderRadius: 999 }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{ fontSize: 26, fontWeight: 700, letterSpacing: 6 }}
            >
              DLCF LUGBE
            </span>
            <span
              style={{
                fontSize: 17,
                letterSpacing: 8,
                color: "#5b5f66",
                marginTop: 6,
              }}
            >
              TESTIMONY
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              fontSize: 96,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: -3,
              maxWidth: 1000,
            }}
          >
            Share what God has done.
          </span>
          <span style={{ fontSize: 28, color: "#5b5f66", marginTop: 22 }}>
            Write it or record it — in under four minutes.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#101014",
            color: "#ffffff",
            padding: "20px 30px",
            borderRadius: 999,
          }}
        >
          <span style={{ fontSize: 20, letterSpacing: 4 }}>
            SHARE YOUR TESTIMONY
          </span>
          <span style={{ fontSize: 20, letterSpacing: 1 }}>/testimony</span>
        </div>
      </div>
    ),
    { ...size },
  );
}