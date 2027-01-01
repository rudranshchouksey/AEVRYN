import Image from "next/image";
import { brand } from "@/content/brand";
import { logoArtwork, type LogoVariant } from "@/content/media";
import { cn } from "@/lib/cn";

/**
 * The approved AEVRYN artwork, drawn from the original SVG files as-is.
 *
 * Size it with a height class only (e.g. "h-14"): width follows the file's
 * own aspect ratio. Never add object-cover, filters, masks or a fixed width —
 * the artwork must not be cropped, stretched or recoloured.
 */
export function Logo({
  variant = "full",
  className,
  alt = brand.name,
  eager = false,
}: {
  variant?: LogoVariant;
  className?: string;
  /** Pass "" when a surrounding link or control already names AEVRYN. */
  alt?: string;
  eager?: boolean;
}) {
  const art = logoArtwork[variant];
  return (
    <Image
      src={art.src}
      width={art.width}
      height={art.height}
      alt={alt}
      unoptimized
      draggable={false}
      loading={eager ? "eager" : "lazy"}
      className={cn("logo-art", className)}
    />
  );
}

/**
 * Site-chrome logo that follows the page theme: the horizontal logo on the
 * light theme, the standalone symbol on the dark theme (the horizontal logo's ink
 * wordmark cannot be read on Ink, and the artwork is never recoloured).
 * Switching is pure CSS (see .logo-theme-* in globals.css), so there is no
 * flash or layout shift before hydration.
 */
export function ThemedLogo({ horizontalClassName, symbolClassName }: { horizontalClassName: string; symbolClassName: string }) {
  return (
    <span className="inline-flex items-center">
      <Logo variant="horizontal" alt={brand.name} eager className={cn("logo-theme-light", horizontalClassName)} />
      <Logo variant="symbol" alt={brand.name} eager className={cn("logo-theme-dark", symbolClassName)} />
    </span>
  );
}
