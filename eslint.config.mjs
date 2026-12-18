import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    // Stricter accessibility rules on top of Next's defaults.
    rules: {
      ...jsxA11y.flatConfigs.strict.rules,
      // A horizontally scrollable region must be keyboard-focusable
      // (axe: scrollable-region-focusable; WAI guidance: role="region" +
      // tabIndex 0 + label). Allow exactly that pattern.
      "jsx-a11y/no-noninteractive-tabindex": ["error", { tags: [], roles: ["tabpanel", "region"], allowExpressionValues: true }],
    },
  },
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
];

export default config;
