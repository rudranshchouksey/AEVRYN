"use client";

import { useScroll } from "framer-motion";
import * as motion from "framer-motion/m";

/** Thin reading-progress bar for article pages. Decorative; the page is fully readable without it. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  return <motion.div aria-hidden="true" style={{ scaleX: scrollYProgress }} className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-creative" />;
}
