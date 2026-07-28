import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

type OrientInput = {
  question: string;
  limit?: number;
  graphDepth?: number;
};

type SymbolSearchInput = {
  query: string;
  symbolKinds?: string[];
  limit?: number;
  cursor?: string;
};

type DefinitionInput = {
  symbolId: string;
  limit?: number;
};

type RelationshipsInput = {
  symbolId: string;
  direction: "incoming" | "outgoing";
  relationshipKinds?: string[];
  limit?: number;
  cursor?: string;
};

type PathSearchInput = {
  query: string;
  mode?: "contains" | "prefix" | "exact" | "glob";
  limit?: number;
  cursor?: string;
};

type TextSearchInput = {
  query: string;
  mode?: "literal" | "regex";
  limit?: number;
  snippetContextLines?: number;
  cursor?: string;
};

const limitSchema = {
  type: "integer",
  minimum: 1,
  maximum: 100,
  description: "Maximum number of results to return.",
};

const cursorSchema = {
  type: "string",
  minLength: 1,
  maxLength: 4096,
  description: "Opaque cursor returned by the preceding matching query.",
};

const relativePathSchema = {
  type: "string",
  minLength: 1,
  maxLength: 512,
  pattern: "^(?![A-Za-z]:)(?![/\\\\])(?!.*(?:^|[/\\\\])\\.\\.(?:[/\\\\]|$)).+$",
  description: "Repository-relative logical path; absolute and parent-traversal paths are rejected.",
};

export default tools({
  orient: {
    description:
      "Call once at the start of a task. Build a ranked, grounded Zod reading order from semantic symbols, files, and graph relationships; batch follow-up reads from this result instead of repeating text scans.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["question"],
      properties: {
        question: {
          type: "string",
          minLength: 1,
          maxLength: 4096,
          pattern: "\\S",
          description: "The implementation question to orient around.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 20,
          description: "Maximum ranked entry points.",
        },
        graphDepth: {
          type: "integer",
          minimum: 0,
          maximum: 2,
          description: "Bounded dependency-neighborhood depth.",
        },
      },
    },
    async run(input: OrientInput) {
      return code.orient(input);
    },
  },

  searchSymbols: {
    description:
      "After the initial orientation, search Symbology for ranked TypeScript symbols by name when the required symbol was not already returned.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["query"],
      properties: {
        query: {
          type: "string",
          minLength: 1,
          maxLength: 512,
          pattern: "\\S",
          description: "Symbol name or name fragment.",
        },
        symbolKinds: {
          type: "array",
          maxItems: 10,
          uniqueItems: true,
          items: {
            type: "string",
            enum: [
              "module",
              "namespace",
              "class",
              "interface",
              "type_alias",
              "enum",
              "function",
              "method",
              "property",
              "variable",
            ],
          },
        },
        limit: limitSchema,
        cursor: cursorSchema,
      },
    },
    async run(input: SymbolSearchInput) {
      return code.searchSymbolsByName({ ...input, languages: ["typescript"] });
    },
  },

  definition: {
    description:
      "Resolve an opaque Symbology symbol ID from orientation or symbol search to its definitions and protocol metadata.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["symbolId"],
      properties: {
        symbolId: {
          type: "string",
          minLength: 1,
          maxLength: 2048,
          description: "Provider-owned symbol ID returned by Symbology.",
        },
        limit: limitSchema,
      },
    },
    async run(input: DefinitionInput) {
      return code.getSymbolDefinition(input);
    },
  },

  relationships: {
    description:
      "Query incoming references or outgoing calls, reads, writes, and aliases for a provider-owned Symbology symbol ID.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["symbolId", "direction"],
      properties: {
        symbolId: {
          type: "string",
          minLength: 1,
          maxLength: 2048,
          description: "Provider-owned symbol ID returned by Symbology.",
        },
        direction: {
          type: "string",
          enum: ["incoming", "outgoing"],
        },
        relationshipKinds: {
          type: "array",
          maxItems: 5,
          uniqueItems: true,
          items: {
            type: "string",
            enum: ["calls", "references", "reads", "writes", "aliases"],
          },
        },
        limit: limitSchema,
        cursor: cursorSchema,
      },
    },
    async run(input: RelationshipsInput) {
      return code.querySymbolRelationships(input);
    },
  },

  searchPaths: {
    description:
      "Constrained path fallback after semantic orientation. Search repository-relative hosted paths without filesystem access.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["query"],
      properties: {
        query: {
          type: "string",
          minLength: 1,
          maxLength: 512,
          pattern: "\\S",
        },
        mode: {
          type: "string",
          enum: ["contains", "prefix", "exact", "glob"],
        },
        limit: limitSchema,
        cursor: cursorSchema,
      },
    },
    async run(input: PathSearchInput) {
      return code.searchPaths(input);
    },
  },

  searchText: {
    description:
      "Constrained text fallback after semantic orientation. Search hosted source text with a bounded literal or regular expression.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["query"],
      properties: {
        query: {
          type: "string",
          minLength: 1,
          maxLength: 512,
          pattern: "\\S",
        },
        mode: {
          type: "string",
          enum: ["literal", "regex"],
        },
        limit: limitSchema,
        snippetContextLines: {
          type: "integer",
          minimum: 0,
          maximum: 5,
        },
        cursor: cursorSchema,
      },
    },
    async run(input: TextSearchInput) {
      return code.searchText(input);
    },
  },

  read: {
    description:
      "Read one focused hosted source module by repository-relative logical path. Batch independent reads with sandbox.execute.",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["path"],
      properties: {
        path: relativePathSchema,
      },
    },
    async run(input: { path: string }) {
      return code.read(input.path);
    },
  },
});
