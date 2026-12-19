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
          background:
            "linear-gradient(135deg, #071b30 0%, #0b2a4a 55%, #103f6d 100%)",
          color: "#ffffff",
          padding: "60px 72px",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-140px",
            bottom: "-180px",
            width: "520px",
            height: "520px",
            borderRadius: "999px",
            border: "2px solid rgba(255,255,255,0.14)",
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <img
            src={DLCF_LOGO_DATA_URI}
            width={84}
            height={84}
            alt=""
            style={{ borderRadius: 999, background: "#ffffff" }}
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
                fontWeight: 600,
                letterSpacing: 8,
                color: "#8ac5f2",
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
              fontSize: 92,
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: -3,
              maxWidth: 1000,
              textTransform: "uppercase",
            }}
          >
            What has God done for you?
          </span>
          <span
            style={{
              fontSize: 28,
              color: "rgba(255,255,255,0.76)",
              marginTop: 22,
            }}
          >
            Write it or record it — in under two minutes.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#1d72c2",
            color: "#ffffff",
            padding: "20px 30px",
            borderRadius: 999,
          }}
        >
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 4 }}>
            SHARE YOUR TESTIMONY
          </span>
          <span style={{ fontSize: 20, letterSpacing: 1 }}>/testimony</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
