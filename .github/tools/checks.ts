import { tools } from "@sweep/tools";
import { typecheckTool } from "@sweep/processors/typescript";
import { testTool } from "@sweep/processors/vitest";
import { lintTool } from "@sweep/processors/eslint";

export default tools({
  build: typecheckTool({
    description: "Build and type-check Zod with TypeScript.",
  }),
  typecheck: typecheckTool({
    description: "Type-check Zod with TypeScript.",
  }),
  test: testTool({
    description: "Run Zod's Vitest suite.",
  }),
  lint: lintTool({
    description: "Lint Zod with ESLint.",
  }),
});
