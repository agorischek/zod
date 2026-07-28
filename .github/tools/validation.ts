import { code } from "@sweep/code";
import { check as biomeCheck } from "@sweep/processors/biome";
import { test as vitestTest } from "@sweep/processors/vitest";
import { tools } from "@sweep/tools";
import { focusedVitestRequest, resolveModuleIds } from "./_validation.js";

type FocusedVitestInput = {
  testPaths: string[];
};

const relativePathSchema = {
  type: "string",
  minLength: 1,
  maxLength: 512,
  pattern: "^(?![A-Za-z]:)(?![/\\\\])(?!.*(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)).+$",
  description: "Repository-relative logical path; absolute and parent-traversal paths are rejected.",
};

const openApiSchemaTest = "packages/zod/src/v4/classic/tests/to-json-schema.test.ts";

export default tools({
  vitest: {
    description:
      "Run focused Vitest tests in the exact active workspace after mutation. Exact repository-relative paths are resolved to hosted module IDs; missing, ambiguous, incomplete, or duplicate resolution fails instead of broadening the run.",
    processors: ["vitest"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["testPaths"],
      properties: {
        testPaths: {
          type: "array",
          minItems: 1,
          maxItems: 50,
          uniqueItems: true,
          items: relativePathSchema,
        },
      },
    },
    async run(input: FocusedVitestInput) {
      const moduleIds = await resolveModuleIds(input.testPaths, (request) => code.searchPaths(request));
      return vitestTest(focusedVitestRequest(moduleIds));
    },
  },

  vitestAll: {
    description:
      "Run the complete Zod Vitest suite only when focused tests are insufficient or as final qualification. Rerun after publication without further mutations.",
    processors: ["vitest"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return vitestTest({});
    },
  },

  typecheck: {
    description:
      "Run the server-native TypeScript compiler over the exact workspace and all discovered Zod package projects. Require a complete, untruncated result with no diagnostics or exclusions, including after publication.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 100000,
          description: "Maximum diagnostics before the result is marked truncated.",
        },
      },
    },
    async run(input: { limit?: number }) {
      return code.check(input);
    },
  },

  openapiSchemas: {
    description:
      "Run Zod's existing OpenAPI 3 JSON Schema contract tests, including the AJV-backed @seriousme/openapi-schema-validator checks.",
    processors: ["vitest"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      const moduleIds = await resolveModuleIds([openApiSchemaTest], (request) => code.searchPaths(request));
      return vitestTest(focusedVitestRequest(moduleIds));
    },
  },

  biome: {
    description: "Run hosted Biome checks against the exact workspace after source or tool declaration changes.",
    processors: ["biome"],
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return biomeCheck({});
    },
  },
});
