import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // The sandbox profile is the real one on this PC, which parallel test files must not empty.
  test: { env: { SCODES_NO_PROFILE_CLEAR: "1" }, include: ["src/**/*.test.{ts,tsx}", "launcher/**/*.test.mjs", "tools/**/*.test.mjs"] },
});
