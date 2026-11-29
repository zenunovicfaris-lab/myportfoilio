import { ImageResponse } from "next/og";

export const alt = "Faris Zenunović, SEO and Meta Ads specialist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ImageResponse cannot read CSS variables, so the site's night palette is spelled
// out here as plain greys: the page, the ink, the muted and faint steps.
const PAPER = "#000000";
const INK = "#ffffff";
const MUTED = "#9a9a9a";
const FAINT = "#6b6b6b";
const RULE = "#2e2e2e";

export default async function OGImage({
  params,
}: {
  // A Promise since Next 16; awaiting a plain object is harmless on older versions.
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isBS = locale === "bs";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: PAPER,
          padding: "72px 80px",
          fontFamily: "sans-serif",
          fontWeight: 400,
        }}
      >
        {/* The name and the role as one two-line head, the second line a step quieter */}
        <div style={{ display: "flex", flexDirection: "column", marginTop: 96 }}>
          <div
            style={{
              fontSize: 112,
              color: INK,
              lineHeight: 1.05,
              letterSpacing: "-0.035em",
            }}
          >
            Faris Zenunović
          </div>
          <div
            style={{
              fontSize: 56,
              color: MUTED,
              lineHeight: 1.15,
              letterSpacing: "-0.025em",
              marginTop: 12,
            }}
          >
            {isBS ? "SEO i Meta Ads specijalista" : "SEO and Meta Ads specialist"}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            paddingTop: 28,
            borderTop: `1px solid ${RULE}`,
            fontSize: 26,
            color: FAINT,
            letterSpacing: "-0.01em",
          }}
        >
          fariszenunovic.com
        </div>
      </div>
    ),
    { ...size }
  );
}
