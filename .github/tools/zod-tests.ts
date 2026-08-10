import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discoverZodTests: {
    description: "Discover Zod's Vitest test suites under packages/zod/src.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({
        query: "packages/zod/src/**/*.test.ts",
        mode: "glob",
      });
    },
  },
});
