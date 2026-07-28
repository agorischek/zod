import { tools } from "@sweep/tools";

const description =
  'Execute JavaScript in an isolated sandbox. Every other tool granted to this run is available as an async API through tools["tool.name"] and nested namespaces such as tools.code.read(input). Return a JSON-serializable value. The sandbox has no filesystem, subprocess, environment, PATH, module-import, or direct network access.';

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
          description: "Async JavaScript function body. Use return to produce the tool result.",
        },
      },
    },
    async run() {
      throw new Error("sandbox.execute is server-owned and must be invoked by the agent runtime.");
    },
  },
});
