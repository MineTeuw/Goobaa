import { ImageResponse } from "next/og";

import { getPublicRelease } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Gooba Client — modern Minecraft client for Fabric";

export default async function OpengraphImage() {
  const release = await getPublicRelease().catch(() => null);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(140deg, #0a0218 0%, #140428 45%, #24044 100%)",
          padding: 72,
          color: "#f4eeff",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -180,
            left: "50%",
            width: 900,
            height: 600,
            transform: "translateX(-50%)",
            background: "radial-gradient(ellipse at center, rgba(156,31,240,0.55), rgba(10,2,24,0) 70%)",
            display: "flex",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26, color: "#b7a6d6" }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: "linear-gradient(180deg, #9c1ff0, #6a0cb0)",
              display: "flex",
            }}
          />
          Minecraft Java Edition · Fabric mod
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div
            style={{
              fontSize: 116,
              fontWeight: 700,
              letterSpacing: 4,
              display: "flex",
              color: "#c084fc",
              textShadow: "0 0 28px rgba(156,31,240,0.85), 0 0 70px rgba(140,20,224,0.6)",
            }}
          >
            GOOBAA
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 600,
              letterSpacing: 30,
              textIndent: 30,
              display: "flex",
              color: "#ffffff",
            }}
          >
            CLIENT
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 34,
              color: "#d8caf0",
              display: "flex",
              textAlign: "center",
            }}
          >
            A modern Minecraft client built for Fabric {release?.minecraftVersion ?? "1.21.11"}
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 24 }}>
          {[
            `v${release?.version ?? "1.0.0"}`,
            "Free download",
            "Windows · macOS · Linux",
          ].map((label) => (
            <div
              key={label}
              style={{
                display: "flex",
                border: "1px solid rgba(255,255,255,0.16)",
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: 999,
                padding: "10px 20px",
                color: "#efe7fb",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}