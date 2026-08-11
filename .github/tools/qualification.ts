import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discoverQualification: {
    description: "Discover Zod's repository-native Vitest qualification configs.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({ query: "vitest.config", mode: "contains" });
    },
  },
});
