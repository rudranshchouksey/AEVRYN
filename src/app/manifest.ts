import type { MetadataRoute } from "next";
import { brand } from "@/content/brand";
import { brandColors } from "@/lib/brand-colors";

/** Icon is the temporary neutral mark until the approved symbol arrives. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: brand.descriptor,
    start_url: "/",
    display: "browser",
    background_color: brandColors.ivory,
    theme_color: brandColors.ivory,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
