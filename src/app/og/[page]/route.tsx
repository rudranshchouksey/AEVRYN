import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/content/brand";
import { shareImages } from "@/content/share-images";
import { brandColors } from "@/lib/brand-colors";

/**
 * /og/[page] — 1200×630 social sharing images, generated at build time from
 * the brand's typefaces and colours. The name is set as text until the
 * approved logo is supplied.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(shareImages).map((page) => ({ page }));
}

const font = (file: string) => readFile(join(process.cwd(), "src", "assets", "og", file));
const fonts = Promise.all([font("fraunces.ttf"), font("fraunces-italic.ttf"), font("dm-sans.ttf")]);

export async function GET(_: Request, { params }: { params: Promise<{ page: string }> }) {
  const share = shareImages[(await params).page];
  if (!share) return new Response("Not found", { status: 404 });
  const [roman, italic, sans] = await fonts;
  const { ink, ivory, lilac, persimmon } = brandColors;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", backgroundColor: ink, color: ivory, fontFamily: "DM Sans" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24 }}>
          <span style={{ letterSpacing: 9 }}>{brand.name}</span>
          <span style={{ color: lilac }}>{share.eyebrow}</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", maxWidth: 1000, columnGap: 22, fontFamily: "Fraunces", fontSize: 92, lineHeight: 1.04, letterSpacing: -2 }}>
          {share.title.split(" ").map((word, i) => (
            <span key={i}>{word}</span>
          ))}
          {(share.emphasis ?? "").split(" ").map((word, i) => (
            <span key={`e${i}`} style={{ fontStyle: "italic", color: lilac }}>
              {word}
            </span>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 24 }}>
          <div style={{ width: 72, height: 6, backgroundColor: persimmon }} />
          <span>{brand.tagline}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Fraunces", data: roman, weight: 400, style: "normal" },
        { name: "Fraunces", data: italic, weight: 400, style: "italic" },
        { name: "DM Sans", data: sans, weight: 500, style: "normal" },
      ],
    },
  );
}
