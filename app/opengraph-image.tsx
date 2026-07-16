import { ImageResponse } from "next/og";
import { getPublicProfile } from "@/lib/content/public-site";

export const alt = "Academic portfolio — Quantum Computing & Cryptography";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Dynamic Open Graph card in the dark "laboratory" identity. */
export default async function OpengraphImage() {
  const profile = await getPublicProfile();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#060a12",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(63,214,238,0.14), transparent 45%), radial-gradient(circle at 15% 85%, rgba(167,139,250,0.12), transparent 45%)",
          color: "#e6edf6",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            color: "#3fd6ee",
            fontSize: 26,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 9999,
              backgroundColor: "#3fd6ee",
            }}
          />
          Quantum Computing · Cryptography
        </div>
        <div style={{ marginTop: 36, fontSize: 88, fontWeight: 700, letterSpacing: "-0.02em" }}>
          {profile.name}
        </div>
        <div style={{ marginTop: 24, fontSize: 34, color: "#a8b4c8", maxWidth: 900, lineHeight: 1.4 }}>
          {profile.headline}
        </div>
        <div style={{ marginTop: 48, fontSize: 24, color: "#7c89a1" }}>{profile.role}</div>
      </div>
    ),
    { ...size },
  );
}
