import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<string, string> & {
  import: string;
  default: string;
};

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as {
  exports: Record<string, string | ConditionalExport>;
};

describe("zod package exports", () => {
  it("provides an ESM default fallback for every conditional export", () => {
    const conditionalExports = Object.entries(packageJson.exports).filter(
      (entry): entry is [string, ConditionalExport] => typeof entry[1] !== "string"
    );

    expect(conditionalExports.length).toBeGreaterThan(0);
    for (const [subpath, conditions] of conditionalExports) {
      expect(conditions.default, subpath).toBe(conditions.import);
      const conditionNames = Object.keys(conditions);
      expect(conditionNames[conditionNames.length - 1], subpath).toBe("default");
    }
  });
});
