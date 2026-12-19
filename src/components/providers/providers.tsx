"use client";

import { LazyMotion, MotionConfig } from "framer-motion";
import { ThemeProvider } from "./theme-provider";

/** The animation engine is a separate download, so it doesn't delay the page itself. */
const features = () => import("./motion-features").then((m) => m.default);

/**
 * reducedMotion="user": Framer Motion disables transform/layout animation for
 * visitors with prefers-reduced-motion, keeping opacity fades only.
 * `strict`: importing the full `motion` component is an error. Use
 * `import * as motion from "framer-motion/m"`.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <LazyMotion features={features} strict>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  );
}
