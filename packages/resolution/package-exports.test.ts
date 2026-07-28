import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string>;

const packageJson = JSON.parse(readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")) as {
  exports: Record<string, string | ConditionalExport>;
};

const conditionalExports = Object.entries(packageJson.exports).filter(
  (entry): entry is [string, ConditionalExport] => typeof entry[1] !== "string"
);

describe("zod package exports", () => {
  it.each(conditionalExports)("provides an ordered default fallback for %s", (_subpath, conditions) => {
    expect(conditions.default).toBe(conditions.import);
    expect(Object.keys(conditions).at(-1)).toBe("default");
  });
});
