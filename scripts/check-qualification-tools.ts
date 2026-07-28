import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  type ExactPathSearchInput,
  type ExactPathSearchResponse,
  focusedVitestRequest,
  resolveModuleIds,
} from "../.github/tools/_validation.ts";

const toolsDirectory = join(process.cwd(), ".github", "tools");
const expectedInventory = new Map([
  ["changes.ts", ["applyBatch", "begin", "finalize", "inspect", "publish"]],
  ["navigation.ts", ["definition", "orient", "read", "relationships", "searchPaths", "searchSymbols", "searchText"]],
  ["sandbox.ts", ["execute"]],
  ["validation.ts", ["biome", "openapiSchemas", "typecheck", "vitest", "vitestAll"]],
]);
const allowedImports = new Set([
  "./_validation.js",
  "@sweep/code",
  "@sweep/processors/biome",
  "@sweep/processors/vitest",
  "@sweep/tools",
]);
const forbiddenSchemaProperties = new Set([
  "authority",
  "environmentId",
  "overlayId",
  "overlayRevision",
  "repository",
  "snapshotId",
  "workspace",
  "workspaceDigest",
]);
const forbiddenRuntimeNames = /\b(?:Bun|Deno|fetch|process)\b|node:|child_process|node_modules/;
const canonicalSandboxDescription =
  'Execute JavaScript in an isolated sandbox. Every other tool granted to this run is available as an async API through tools["tool.name"] and nested namespaces such as tools.code.read(input). Return a JSON-serializable value. The sandbox has no filesystem, subprocess, environment, PATH, module-import, or direct network access.';
const canonicalSandboxSchema = `{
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
    }`;

const publicEntries = readdirSync(toolsDirectory)
  .filter((name) => /\.(?:mjs|js|ts)$/.test(name) && !name.startsWith("_") && !name.endsWith(".d.ts"))
  .sort();

assert.deepEqual(publicEntries, [...expectedInventory.keys()].sort(), "unexpected public qualification tool entry");

for (const fileName of publicEntries) {
  const path = join(toolsDirectory, fileName);
  const source = readFileSync(path, "utf8");
  assert.doesNotMatch(source, forbiddenRuntimeNames, `${fileName} grants or references unsupported runtime authority`);

  for (const match of source.matchAll(/\bfrom\s+["']([^"']+)["']/g)) {
    const specifier = match[1];
    assert.ok(specifier && allowedImports.has(specifier), `${fileName} imports ${specifier}`);
  }

  const toolsObject = extractObjectAfter(source, "export default tools(");
  const toolNames = [...toolsObject.matchAll(/^ {2}([A-Za-z][A-Za-z0-9]*): \{/gm)].map((match) => match[1]).sort();
  assert.deepEqual(toolNames, expectedInventory.get(fileName), `${fileName} tool inventory changed`);

  for (const toolName of toolNames) {
    assert.ok(toolName, `${fileName} has an unnamed tool`);
    const tool = extractNamedObject(toolsObject, toolName);
    assert.match(tool, /\bdescription\s*:/, `${fileName}.${toolName} needs a description`);
    assert.match(tool, /\binputSchema\s*:/, `${fileName}.${toolName} needs an inputSchema`);
    assert.match(tool, /\basync run\s*\(/, `${fileName}.${toolName} needs a run method`);

    const schema = extractObjectAfter(tool, "inputSchema:");
    assert.match(schema, /\badditionalProperties:\s*false\b/, `${fileName}.${toolName} schema must fail closed`);
    for (const forbidden of forbiddenSchemaProperties) {
      assert.ok(
        !new RegExp(`\\b${forbidden}\\s*:`).test(schema),
        `${fileName}.${toolName} exposes server-owned ${forbidden}`
      );
    }
  }
}

const navigation = readFileSync(join(toolsDirectory, "navigation.ts"), "utf8");
for (const method of ["orient", "searchSymbolsByName", "getSymbolDefinition", "querySymbolRelationships"]) {
  assert.match(navigation, new RegExp(`code\\.${method}\\b`), `navigation.ts must use code.${method}`);
}

const changes = readFileSync(join(toolsDirectory, "changes.ts"), "utf8");
for (const method of ["beginChange", "applyBatch", "inspectChange", "finalizeChange", "createPullRequest"]) {
  assert.match(changes, new RegExp(`code\\.${method}\\b`), `changes.ts must use code.${method}`);
}

const sandbox = readFileSync(join(toolsDirectory, "sandbox.ts"), "utf8");
assert.equal(extractStringConstant(sandbox, "description"), canonicalSandboxDescription);
const sandboxExecute = extractNamedObject(extractObjectAfter(sandbox, "export default tools("), "execute");
assert.equal(extractObjectAfter(sandboxExecute, "inputSchema:"), canonicalSandboxSchema);

const validation = readFileSync(join(toolsDirectory, "validation.ts"), "utf8");
assert.doesNotMatch(
  validation,
  /selector:\s*(?:input|\{\s*(?:testPath|testPaths|projectRoot)\s*:)/,
  "Vitest processor requests must not use path selectors"
);
assert.equal(
  [...validation.matchAll(/vitestTest\(focusedVitestRequest\(moduleIds\)\)/g)].length,
  2,
  "focused Vitest tools must invoke the processor with exact moduleIds"
);
assert.deepEqual(focusedVitestRequest(["module-a", "module-b"]), {
  selector: {
    moduleIds: ["module-a", "module-b"],
  },
});

const requests: ExactPathSearchInput[] = [];
const responses = new Map<string, ExactPathSearchResponse>([
  ["a.test.ts", exactPathResponse("a.test.ts", "module-a")],
  ["b.test.ts", exactPathResponse("b.test.ts", "module-b")],
]);
assert.deepEqual(
  await resolveModuleIds(["a.test.ts", "b.test.ts"], async (request) => {
    requests.push(request);
    const response = responses.get(request.query);
    assert.ok(response);
    return response;
  }),
  ["module-a", "module-b"]
);
assert.deepEqual(requests, [
  { query: "a.test.ts", mode: "exact", limit: 2 },
  { query: "b.test.ts", mode: "exact", limit: 2 },
]);

await assert.rejects(
  resolveModuleIds(["missing.test.ts"], async () => exactPathResponse("other.test.ts", "module-other")),
  /Expected exactly one hosted module/
);
await assert.rejects(
  resolveModuleIds(["ambiguous.test.ts"], async () => ({
    ...exactPathResponse("ambiguous.test.ts", "module-a"),
    results: [
      { id: "module-a", logicalPath: "ambiguous.test.ts" },
      { id: "module-b", logicalPath: "ambiguous.test.ts" },
    ],
  })),
  /Expected exactly one hosted module/
);
await assert.rejects(
  resolveModuleIds(["incomplete.test.ts"], async () => ({
    ...exactPathResponse("incomplete.test.ts", "module-a"),
    metadata: { incomplete: true, budget: { truncated: false } },
  })),
  /resolution was incomplete/
);
await assert.rejects(
  resolveModuleIds(["truncated.test.ts"], async () => ({
    ...exactPathResponse("truncated.test.ts", "module-a"),
    metadata: { incomplete: false, budget: { truncated: true } },
  })),
  /resolution was incomplete/
);
await assert.rejects(
  resolveModuleIds(["a.test.ts", "b.test.ts"], async (request) => exactPathResponse(request.query, "same-module")),
  /distinct hosted modules/
);
await assert.rejects(
  resolveModuleIds(
    ["module-id-only.test.ts"],
    async () =>
      ({
        ...exactPathResponse("module-id-only.test.ts", ""),
        results: [{ moduleId: "fabricated-module-id", logicalPath: "module-id-only.test.ts" }],
      }) as unknown as ExactPathSearchResponse
  ),
  /did not include an ID/
);

const documentation = readFileSync(join(toolsDirectory, "README.md"), "utf8");
for (const phrase of [
  "orient` once",
  "changes.begin",
  "validation.typecheck",
  "changes.finalize",
  "After finalization",
]) {
  assert.match(documentation, new RegExp(escapeRegExp(phrase)), `README must document ${phrase}`);
}

function extractNamedObject(source: string, name: string): string {
  const match = new RegExp(`^  ${escapeRegExp(name)}: \\{`, "m").exec(source);
  assert.ok(match, `missing ${name} object`);
  return extractBalancedObject(source, source.indexOf("{", match.index));
}

function extractObjectAfter(source: string, marker: string): string {
  const markerIndex = source.indexOf(marker);
  assert.notEqual(markerIndex, -1, `missing ${marker}`);
  const openIndex = source.indexOf("{", markerIndex + marker.length);
  assert.notEqual(openIndex, -1, `missing object after ${marker}`);
  return extractBalancedObject(source, openIndex);
}

function extractBalancedObject(source: string, openIndex: number): string {
  let depth = 0;
  let quote = "";
  let escaped = false;

  for (let index = openIndex; index < source.length; index += 1) {
    const character = source[index] ?? "";
    if (quote) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === quote) quote = "";
      continue;
    }
    if (character === '"' || character === "'" || character === "`") {
      quote = character;
      continue;
    }
    if (character === "{") depth += 1;
    if (character === "}") depth -= 1;
    if (depth === 0) return source.slice(openIndex, index + 1);
  }

  throw new Error("unterminated object literal");
}

function extractStringConstant(source: string, name: string): string {
  const match = new RegExp(`const ${escapeRegExp(name)}\\s*=\\s*(['"])(.*?)\\1;`, "s").exec(source);
  assert.ok(match?.[2], `missing string constant ${name}`);
  assert.doesNotMatch(match[2], /\\/, `${name} must be a direct canonical string`);
  return match[2];
}

function exactPathResponse(logicalPath: string, id: string): ExactPathSearchResponse {
  return {
    results: [{ id, logicalPath }],
    metadata: {
      incomplete: false,
      budget: {
        truncated: false,
      },
    },
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
