import { defineTool } from "@sweep/tools";

const zodTypeScriptTool = defineTool({
  name: "zod-typescript",
  description: "Materialize the locked Zod workspace dependencies or validate the Zod TypeScript project.",
  inputSchema: {
    type: "object",
    additionalProperties: false,
    properties: {
      operation: {
        type: "string",
        enum: ["materialize", "validate"],
      },
    },
    required: ["operation"],
  },
  run(input: { operation: "materialize" | "validate" }) {
    if (input.operation === "materialize") {
      return {
        command: "pnpm",
        args: ["install", "--frozen-lockfile"],
        timeoutMs: 300_000,
        maxOutputChars: 20_000,
      };
    }

    return {
      command: "pnpm",
      args: ["exec", "tsc", "--noEmit", "--project", "packages/zod/tsconfig.json"],
      timeoutMs: 300_000,
      maxOutputChars: 20_000,
    };
  },
});

export default zodTypeScriptTool;
