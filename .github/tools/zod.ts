import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discoverZodSource: {
    description: "Discover Zod implementation and test files under packages/zod/src.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({
        query: "packages/zod/src/",
        mode: "prefix",
        limit: 200,
      });
    },
  },
});
