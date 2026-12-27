import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

// Next 16 enables additional React Hooks checks. Keep legacy state/effect
// behavior unchanged during this dependency-only upgrade, while reporting the
// existing findings as warnings in the affected files (not disabling checks).
// See docs/next16-upgrade.md for the follow-up scope.
const legacyGroup = "pages/random_name_app/group/\\[id\\].tsx";
const legacyDraw = "pages/random_name_app/id/\\[id\\].tsx";

export default defineConfig([
  ...nextVitals,
  globalIgnores([
    "**/*.config.js",
    "public/**",
    "test-results/**",
    "playwright-report/**",
    "next-env.d.ts",
  ]),
  {
    files: ["components/Chatbar/NewListCreator.tsx", legacyGroup, legacyDraw],
    rules: { "react-hooks/immutability": "warn" },
  },
  {
    files: [
      "components/EditListForm/EditListForm.tsx",
      "pages/random_name_app/home.tsx",
      legacyGroup,
      legacyDraw,
    ],
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  {
    files: [legacyGroup],
    rules: { "react-hooks/preserve-manual-memoization": "warn" },
  },
]);
