import type { MetadataRoute } from "next";
import { brand } from "@/content/brand";
import { brandColors } from "@/lib/brand-colors";

/** Icons: the approved AEVRYN symbol (original SVG + PNGs rendered from it). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: brand.descriptor,
    start_url: "/",
    display: "browser",
    background_color: brandColors.ivory,
    theme_color: brandColors.ivory,
    icons: [
      { src: "/brand/AEVRYN_symbol.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/brand/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
