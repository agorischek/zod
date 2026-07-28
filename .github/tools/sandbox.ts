import { tools } from "@sweep/tools";

const description =
  'Batch independent calls to the other granted tools in isolated async JavaScript through tools["tool.name"] or namespace syntax. Return JSON-serializable data. The sandbox has no filesystem, subprocess, environment, module-import, PATH, or direct network access.';

export default tools({
  execute: {
    description,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["code"],
      properties: {
        code: {
          type: "string",
          minLength: 1,
          maxLength: 262144,
          description: "Async JavaScript function body; use return to produce the result.",
        },
      },
    },
    async run() {
      throw new Error("sandbox.execute is server-owned and must be invoked by the agent runtime.");
    },
  },
});
