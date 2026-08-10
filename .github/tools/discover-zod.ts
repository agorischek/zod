import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discoverZodEntrypoints: {
    description: "Discover Zod TypeScript source entrypoints.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({
        query: "packages/zod/src/**/index.ts",
        mode: "glob",
      });
    },
  },
});
