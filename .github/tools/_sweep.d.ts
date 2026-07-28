declare module "@sweep/tools" {
  export function tools(definitions: Record<string, unknown>): unknown;
}

declare module "@sweep/code" {
  type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };
  type PathSearchResponse = {
    results: Array<{
      moduleId: string;
      logicalPath?: string;
    }>;
    metadata: {
      incomplete: boolean;
      budget: {
        truncated: boolean;
      };
    };
  };

  export const code: {
    applyBatch(input: unknown): Promise<JsonValue>;
    beginChange(input: unknown): Promise<JsonValue>;
    check(input: unknown): Promise<JsonValue>;
    createPullRequest(input: unknown): Promise<JsonValue>;
    finalizeChange(input: unknown): Promise<JsonValue>;
    getSymbolDefinition(input: unknown): Promise<JsonValue>;
    inspectChange(input: unknown): Promise<JsonValue>;
    orient(input: unknown): Promise<JsonValue>;
    querySymbolRelationships(input: unknown): Promise<JsonValue>;
    read(path: string): Promise<JsonValue>;
    searchPaths(input: unknown): Promise<PathSearchResponse>;
    searchSymbolsByName(input: unknown): Promise<JsonValue>;
    searchText(input: unknown): Promise<JsonValue>;
  };
}

declare module "@sweep/processors/biome" {
  export function check(options?: unknown): Promise<unknown>;
}

declare module "@sweep/processors/vitest" {
  export function test(options?: unknown): Promise<unknown>;
}
