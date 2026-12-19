import { Approach } from "@/components/home/approach";
import { Capabilities } from "@/components/home/capabilities";
import { Founders } from "@/components/home/founders";
import { Hero } from "@/components/home/hero";
import { Philosophy } from "@/components/home/philosophy";
import { SelectedWork } from "@/components/home/selected-work";
import { pageMetadata } from "@/lib/metadata";
import { brand } from "@/content/brand";
import { Invitation } from "@/components/sections/invitation";

export const metadata = pageMetadata({ description: brand.description, path: "/" });

/**
 * AEVRYN homepage — seven chapters:
 * Arrival → Philosophy → Capabilities → Selected Work → Approach → Founders → Invitation.
 * Rhythm of grounds: Ivory → Ink → Ivory → Ink → Ivory → Ivory → Lilac → (Ink footer).
 */
export default function Home() {
  return (
    <>
      <Hero />
      <Philosophy />
      <Capabilities />
      <SelectedWork />
      <Approach />
      <Founders />
      <Invitation />
    </>
  );
}
