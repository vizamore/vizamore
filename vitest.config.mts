import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/**/test/**/*.test.ts"],
    environment: "node",
    testTimeout: 20_000,
    // Integration tests share the local database; run files one at a time.
    fileParallelism: false,
  },
});
