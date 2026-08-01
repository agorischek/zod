import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const packagePath = join(
  fileURLToPath(new URL("..", import.meta.url)),
  "packages",
  "zod",
  "package.json"
);
const packageJson: unknown = JSON.parse(readFileSync(packagePath, "utf8"));

function getRecord(value: unknown, name: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${name} must be an object`);
  }
  return value as Record<string, unknown>;
}

function getString(record: Record<string, unknown>, key: string, name: string): string {
  const value = record[key];
  if (typeof value !== "string") {
    throw new Error(`${name}.${key} must be a string`);
  }
  return value;
}

const manifest = getRecord(packageJson, "package.json");
const exportsMap = getRecord(manifest.exports, "package.json exports");
const zshy = getRecord(manifest.zshy, "package.json zshy");
const sourceExports = getRecord(zshy.exports, "package.json zshy.exports");

const publishedSubpaths = Object.keys(exportsMap);
const sourceSubpaths = Object.keys(sourceExports);
if (publishedSubpaths.join("\n") !== sourceSubpaths.join("\n")) {
  throw new Error("package.json exports and zshy.exports must declare the same ordered subpaths");
}

const expectedConditions = ["@zod/source", "types", "import", "require", "default"];
for (const subpath of publishedSubpaths) {
  const publishedTarget = exportsMap[subpath];
  const sourceTarget = getString(sourceExports, subpath, "zshy.exports");

  if (typeof publishedTarget === "string") {
    if (publishedTarget !== sourceTarget) {
      throw new Error(`exports[${subpath}] must match zshy.exports[${subpath}]`);
    }
    continue;
  }

  const conditions = getRecord(publishedTarget, `exports[${subpath}]`);
  if (Object.keys(conditions).join("\n") !== expectedConditions.join("\n")) {
    throw new Error(`exports[${subpath}] must use ordered conditions: ${expectedConditions.join(", ")}`);
  }

  if (getString(conditions, "@zod/source", `exports[${subpath}]`) !== sourceTarget) {
    throw new Error(`exports[${subpath}].@zod/source must match zshy.exports[${subpath}]`);
  }
  const defaultTarget = getString(conditions, "default", `exports[${subpath}]`);
  const importTarget = getString(conditions, "import", `exports[${subpath}]`);
  if (defaultTarget !== importTarget) {
    throw new Error(`exports[${subpath}].default must match its ESM import target`);
  }
}
