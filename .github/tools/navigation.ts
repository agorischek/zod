import { code } from "@sweep/code";
import { tools } from "@sweep/tools";

type Language =
  | "typescript"
  | "javascript"
  | "python"
  | "go"
  | "rust"
  | "java"
  | "csharp"
  | "c"
  | "cpp"
  | "ruby"
  | "php"
  | "kotlin"
  | "swift";

type SymbolKind =
  | "module"
  | "namespace"
  | "class"
  | "interface"
  | "type_alias"
  | "enum"
  | "function"
  | "method"
  | "constructor"
  | "property"
  | "accessor"
  | "variable"
  | "parameter"
  | "type_parameter"
  | "import_alias"
  | "export_alias"
  | "overload_set"
  | "signature";

type RelationshipKind = "calls" | "references" | "reads" | "writes" | "aliases";

type SearchSymbolsInput = {
  query: string;
  languages?: Language[];
  symbolKinds?: SymbolKind[];
  limit?: number;
  cursor?: string;
};

type DefinitionInput = {
  symbolId: string;
  limit?: number;
};

type TypeScriptSymbolsInput = {
  query: string;
  limit?: number;
};

type RelationshipsInput = {
  symbolId: string;
  direction: "incoming" | "outgoing";
  relationshipKinds?: RelationshipKind[];
  limit?: number;
  cursor?: string;
};

const DEFAULT_LIMIT = 25;

const limitSchema = {
  type: "integer",
  description: "Maximum number of protocol items to return.",
  minimum: 1,
  maximum: 100,
};

const cursorSchema = {
  type: "string",
  description: "Opaque provider cursor returned by a previous matching query.",
  minLength: 1,
  maxLength: 4096,
};

export default tools({
  searchSymbols: {
    description:
      "Search Symbology for symbols by name in the sandbox-bound workspace.",
    inputSchema: {
      type: "object",
      description: "A bounded Symbology symbol-name search.",
      additionalProperties: false,
      required: ["query"],
      properties: {
        query: {
          type: "string",
          description: "Non-blank symbol name or name fragment to search for.",
          minLength: 1,
          maxLength: 512,
          pattern: "\\S",
        },
        languages: {
          type: "array",
          description: "Optional supported source-language filters.",
          maxItems: 13,
          uniqueItems: true,
          items: {
            type: "string",
            enum: [
              "typescript",
              "javascript",
              "python",
              "go",
              "rust",
              "java",
              "csharp",
              "c",
              "cpp",
              "ruby",
              "php",
              "kotlin",
              "swift",
            ],
          },
        },
        symbolKinds: {
          type: "array",
          description: "Optional stable Symbology symbol-kind filters.",
          maxItems: 19,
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
              "constructor",
              "property",
              "accessor",
              "variable",
              "parameter",
              "type_parameter",
              "import_alias",
              "export_alias",
              "overload_set",
              "signature",
            ],
          },
        },
        limit: limitSchema,
        cursor: cursorSchema,
      },
    },
    async run(input: SearchSymbolsInput) {
      return code.searchSymbolsByName({
        ...input,
        limit: input.limit ?? DEFAULT_LIMIT,
      });
    },
  },

  definition: {
    description:
      "Resolve a provider-owned Symbology symbol ID to its definitions and protocol metadata.",
    inputSchema: {
      type: "object",
      description: "A bounded definition lookup by provider-owned symbol ID.",
      additionalProperties: false,
      required: ["symbolId"],
      properties: {
        symbolId: {
          type: "string",
          description:
            "Opaque provider-owned symbol ID returned by Symbology.",
          minLength: 1,
          maxLength: 2048,
        },
        limit: limitSchema,
      },
    },
    async run(input: DefinitionInput) {
      return code.getSymbolDefinition({
        ...input,
        limit: input.limit ?? DEFAULT_LIMIT,
      });
    },
  },

  typescriptSymbols: {
    description:
      "Run one bounded TypeScript compiler-backed symbol search in the exact workspace.",
    inputSchema: {
      type: "object",
      description: "A bounded compiler-backed symbol search.",
      additionalProperties: false,
      required: ["query"],
      properties: {
        query: {
          type: "string",
          description: "Non-blank TypeScript symbol name or fragment.",
          minLength: 1,
          maxLength: 512,
          pattern: "\\S",
        },
        limit: limitSchema,
      },
    },
    async run(input: TypeScriptSymbolsInput) {
      return code.searchSymbols({
        ...input,
        limit: input.limit ?? DEFAULT_LIMIT,
      });
    },
  },

  relationships: {
    description:
      "Query incoming or outgoing Symbology relationship endpoints for a provider-owned symbol ID.",
    inputSchema: {
      type: "object",
      description:
        "A bounded incoming or outgoing relationship query by provider-owned symbol ID.",
      additionalProperties: false,
      required: ["symbolId", "direction"],
      properties: {
        symbolId: {
          type: "string",
          description:
            "Opaque provider-owned symbol ID returned by Symbology.",
          minLength: 1,
          maxLength: 2048,
        },
        direction: {
          type: "string",
          description:
            "Whether relationships point toward or away from the requested symbol.",
          enum: ["incoming", "outgoing"],
        },
        relationshipKinds: {
          type: "array",
          description: "Optional supported relationship-kind filters.",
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
      return code.querySymbolRelationships({
        ...input,
        limit: input.limit ?? DEFAULT_LIMIT,
      });
    },
  },
});
