import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

export default tools({
  discoverQualificationBase: {
    description: "Discover Zod's repository-native Vitest configuration files.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.searchPaths({ query: "vitest.config.ts", mode: "contains" });
    },
  },
});
