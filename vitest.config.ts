import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

const root = import.meta.dirname;

export default defineConfig({
  resolve: {
    alias: {
      "@cinderwell/protocol": resolve(root, "packages/protocol/src/index.ts"),
      "@cinderwell/content": resolve(root, "packages/content/src/index.ts"),
      "@cinderwell/combat": resolve(root, "packages/combat/src/index.ts"),
      "@cinderwell/economy": resolve(root, "packages/economy/src/index.ts"),
      "@cinderwell/engine": resolve(root, "packages/engine/src/index.ts"),
      "@cinderwell/ai": resolve(root, "packages/ai/src/index.ts"),
      "@cinderwell/rendering": resolve(root, "packages/rendering/src/index.ts"),
      "@cinderwell/ui": resolve(root, "packages/ui/src/index.ts"),
      "@cinderwell/audio": resolve(root, "packages/audio/src/index.ts"),
      "@cinderwell/testing": resolve(root, "packages/testing/src/index.ts"),
      "@cinderwell/tools": resolve(root, "packages/tools/src/index.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "packages/**/*.test.ts", "apps/server/tests/**/*.test.ts"],
  },
});
