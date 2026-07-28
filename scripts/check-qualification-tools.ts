import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const toolsDirectory = join(process.cwd(), ".github", "tools");
const expectedInventory = new Map([
  ["changes.ts", ["applyBatch", "begin", "finalize", "inspect", "publish"]],
  ["navigation.ts", ["definition", "orient", "read", "relationships", "searchPaths", "searchSymbols", "searchText"]],
  ["sandbox.ts", ["execute"]],
  ["validation.ts", ["biome", "openapiSchemas", "typecheck", "vitest", "vitestAll"]],
]);
const allowedImports = new Set(["@sweep/code", "@sweep/processors/biome", "@sweep/processors/vitest", "@sweep/tools"]);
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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
