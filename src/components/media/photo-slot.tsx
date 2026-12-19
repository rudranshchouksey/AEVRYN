import Image from "next/image";
import type { Photo } from "@/content/media";
import { cn } from "@/lib/cn";
import { MediaPlaceholder } from "./media-placeholder";

/**
 * An approved photograph, or the labelled placeholder while there is none.
 * The frame's size comes from `className` either way, so the layout doesn't
 * move when the photograph arrives.
 */
export function PhotoSlot({
  photo,
  label,
  kind,
  tone,
  sizes,
  priority = false,
  className,
}: {
  photo: Photo | null;
  label: string;
  kind: "Photograph" | "Portrait";
  tone?: "paper" | "lilac";
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!photo) return <MediaPlaceholder label={label} kind={kind} tone={tone} className={className} />;
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} preload={priority} className="object-cover" style={{ objectPosition: photo.focus }} />
    </div>
  );
}
