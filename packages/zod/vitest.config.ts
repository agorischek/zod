import { defineProject, mergeConfig } from "vitest/config";
import rootConfig from "../../vitest.config.js";

export default mergeConfig(
  rootConfig,
  defineProject({
    resolve: {
      conditions: ["@zod/source", "default"],
    },
    test: {
      include: ["src/**/*.test.ts"],
      typecheck: {
        tsconfig: "./tsconfig.test.json",
      },
    },
  })
);
