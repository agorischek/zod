import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discover: {
    description: "Discover Zod source and test files for repository-native qualification.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({
        query: "packages/zod/src/",
        mode: "prefix",
        limit: 100,
      });
    },
  },
});
