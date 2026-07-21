import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
  exports: Record<string, string | ConditionalExport>;
};
const conditionalExports = Object.entries(packageJson.exports).filter(
  (entry): entry is [string, ConditionalExport] => typeof entry[1] !== "string"
);

describe("zod package exports", () => {
  it.each(conditionalExports)("provides a trailing default condition for %s", (_subpath, conditions) => {
    expect(conditions.default).toBe(conditions.import);
    expect(Object.keys(conditions).at(-1)).toBe("default");
  });
});
