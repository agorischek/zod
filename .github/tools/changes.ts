import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

type FileOperation =
  | { operation: "create"; path: string; content: string }
  | { operation: "replaceText"; path: string; search: string; replace: string }
  | { operation: "delete"; path: string }
  | { operation: "move"; from: string; to: string };

const relativePathSchema = {
  type: "string",
  minLength: 1,
  maxLength: 512,
  pattern: "^(?![A-Za-z]:)(?![/\\\\])(?!.*(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)).+$",
  description: "Repository-relative logical path; absolute and parent-traversal paths are rejected.",
};

const contentSchema = {
  type: "string",
  maxLength: 1048576,
};

export default tools({
  begin: {
    description:
      "After orientation and focused inspection, begin or reuse the server-bound durable overlay. Do this before any mutation.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.beginChange({});
    },
  },

  applyBatch: {
    description:
      "Apply one bounded atomic batch to the active overlay. Prefer a single coherent batch; replacements require an exact unique match and never expose filesystem or shell authority.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["operations"],
      properties: {
        operations: {
          type: "array",
          minItems: 1,
          maxItems: 100,
          items: {
            oneOf: [
              {
                type: "object",
                additionalProperties: false,
                required: ["operation", "path", "content"],
                properties: {
                  operation: { const: "create" },
                  path: relativePathSchema,
                  content: contentSchema,
                },
              },
              {
                type: "object",
                additionalProperties: false,
                required: ["operation", "path", "search", "replace"],
                properties: {
                  operation: { const: "replaceText" },
                  path: relativePathSchema,
                  search: {
                    type: "string",
                    minLength: 1,
                    maxLength: 1048576,
                    description: "Exact text that must occur once.",
                  },
                  replace: contentSchema,
                },
              },
              {
                type: "object",
                additionalProperties: false,
                required: ["operation", "path"],
                properties: {
                  operation: { const: "delete" },
                  path: relativePathSchema,
                },
              },
              {
                type: "object",
                additionalProperties: false,
                required: ["operation", "from", "to"],
                properties: {
                  operation: { const: "move" },
                  from: relativePathSchema,
                  to: relativePathSchema,
                },
              },
            ],
          },
        },
      },
    },
    async run(input: { operations: FileOperation[] }) {
      return code.applyBatch(input);
    },
  },

  inspect: {
    description:
      "Inspect the exact active overlay, staged mutations, revision, and repository-tool contract diagnostics before validation or finalization.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.inspectChange({});
    },
  },

  finalize: {
    description:
      "After focused Vitest, package-aware TypeScript, and applicable schema validation pass, materialize and push the active overlay. Then publish if requested and rerun validation against the unchanged finalized workspace.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
    async run() {
      return code.finalizeChange({});
    },
  },

  publish: {
    description:
      "Create a pull request only after finalize. Supply semantic title/body metadata only; the server owns repository, head, base, branch, commit, and publication identity.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["title"],
      properties: {
        title: {
          type: "string",
          minLength: 1,
          maxLength: 256,
          pattern: "\\S",
        },
        body: {
          type: "string",
          maxLength: 65536,
        },
        draft: {
          type: "boolean",
        },
        maintainerCanModify: {
          type: "boolean",
        },
      },
    },
    async run(input: {
      title: string;
      body?: string;
      draft?: boolean;
      maintainerCanModify?: boolean;
    }) {
      return code.createPullRequest(input);
    },
  },
});
