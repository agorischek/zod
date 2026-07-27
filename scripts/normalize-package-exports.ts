#!/usr/bin/env tsx

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const packageJsonPath = join(import.meta.dirname, "../packages/zod/package.json");
const packageJson: unknown = JSON.parse(readFileSync(packageJsonPath, "utf8"));

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

if (!isRecord(packageJson) || !isRecord(packageJson.exports)) {
  throw new Error("zod package.json must define an exports object");
}

for (const [subpath, target] of Object.entries(packageJson.exports)) {
  if (!isRecord(target)) {
    continue;
  }

  const typesTarget = target.types;
  const importTarget = target.import;
  const requireTarget = target.require;
  if (
    typeof typesTarget !== "string" ||
    !typesTarget.endsWith(".d.cts") ||
    typeof importTarget !== "string" ||
    !importTarget.endsWith(".js") ||
    typeof requireTarget !== "string" ||
    !requireTarget.endsWith(".cjs")
  ) {
    continue;
  }

  const { types: _types, import: _import, require: _require, ...conditions } = target;
  packageJson.exports[subpath] = {
    ...conditions,
    import: {
      types: typesTarget.replace(/\.d\.cts$/, ".d.ts"),
      default: importTarget,
    },
    require: {
      types: typesTarget,
      default: requireTarget,
    },
    default: importTarget,
  };
}

writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);
