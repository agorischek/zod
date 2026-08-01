#!/usr/bin/env tsx

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type ConditionalTarget = string | { types: string; default: string };
type ExportEntry =
  | string
  | {
      "@zod/source"?: string;
      types?: string;
      import?: ConditionalTarget;
      require?: ConditionalTarget;
    };

const packageJsonPath = join(import.meta.dirname, "../packages/zod/package.json");
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
  exports: Record<string, ExportEntry>;
};

for (const entry of Object.values(packageJson.exports)) {
  if (typeof entry === "string") {
    continue;
  }

  const importTarget = typeof entry.import === "string" ? entry.import : entry.import?.default;
  const requireTarget = typeof entry.require === "string" ? entry.require : entry.require?.default;

  if (!importTarget?.endsWith(".js") || !requireTarget?.endsWith(".cjs")) {
    continue;
  }

  entry.import = {
    types: importTarget.replace(/\.js$/, ".d.ts"),
    default: importTarget,
  };
  entry.require = {
    types: requireTarget.replace(/\.cjs$/, ".d.cts"),
    default: requireTarget,
  };
  delete entry.types;
}

writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`, "utf8");
