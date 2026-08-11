import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discoverZodSource: {
    description: "Discover Zod v4 implementation and test files.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({
        query: "packages/zod/src/v4/",
        mode: "prefix",
        limit: 100,
      });
    },
  },
});
