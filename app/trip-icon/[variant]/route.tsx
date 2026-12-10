import { ImageResponse } from "next/og";

/**
 * The trip app's home-screen icon: a sun setting into the sea. Public and
 * generic on purpose (browsers fetch icons without cookies), drawn rather
 * than shipped so every size stays crisp. Variants: `192`, `512`, `180`
 * (Apple touch), `maskable-512` (full-bleed square, the sun inside the safe zone).
 */
const VARIANTS: Record<string, { size: number; maskable: boolean }> = {
  "180": { size: 180, maskable: false },
  "192": { size: 192, maskable: false },
  "512": { size: 512, maskable: false },
  "maskable-512": { size: 512, maskable: true },
};

export async function GET(_request: Request, { params }: { params: Promise<{ variant: string }> }) {
  const spec = VARIANTS[(await params).variant];
  if (!spec) return new Response("Not found.", { status: 404 });
  const { size, maskable } = spec;
  // Maskable icons are cropped by the launcher: the scene goes edge to edge (sun and glints already sit inside the safe zone).
  const radius = maskable ? 0 : size * 0.22;
  const u = (n: number) => n * size;

  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: "transparent" }}>
        <div
          style={{
            width: u(1),
            height: u(1),
            borderRadius: radius,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            position: "relative",
            background: "linear-gradient(180deg, #FBE6EF 0%, #F8CFC4 52%, #F2B49A 62%)",
          }}
        >
          {/* The sun, half sunk below the horizon. */}
          <div
            style={{
              position: "absolute",
              left: u(0.27),
              top: u(0.36),
              width: u(0.46),
              height: u(0.46),
              borderRadius: u(0.23),
              background: "linear-gradient(180deg, #F7D58B 0%, #E9A960 100%)",
            }}
          />
          {/* The sea. */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: u(0.6),
              width: u(1),
              height: u(0.4),
              background: "linear-gradient(180deg, #4A3358 0%, #2B1830 100%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingTop: u(0.07),
              gap: u(0.055),
            }}
          >
            <div style={{ width: u(0.34), height: Math.max(2, u(0.022)), borderRadius: u(0.02), background: "#E9B872" }} />
            <div style={{ width: u(0.22), height: Math.max(2, u(0.02)), borderRadius: u(0.02), background: "#D9A766", opacity: 0.8 }} />
            <div style={{ width: u(0.12), height: Math.max(2, u(0.018)), borderRadius: u(0.02), background: "#C99A5E", opacity: 0.6 }} />
          </div>
        </div>
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=604800, immutable" } },
  );
}
