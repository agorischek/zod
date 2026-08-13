import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discoverZodTests: {
    description: "Discover Zod's TypeScript test files for targeted Vitest qualification.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({
        query: "packages/zod/src/**/*.test.ts",
        mode: "glob",
        limit: 100,
      });
    },
  },
});
