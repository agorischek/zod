import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

interface ConditionalExport {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
}

interface ZodPackageJson {
  zshy: {
    exports: Record<string, string>;
  };
  exports: Record<string, ConditionalExport | string>;
}

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson: ZodPackageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

describe("zod package boundary", () => {
  it("keeps source and published export subpaths aligned", () => {
    expect(Object.keys(packageJson.exports).sort()).toEqual(Object.keys(packageJson.zshy.exports).sort());
  });

  it("provides a default ESM fallback for every runtime export", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string") {
        expect(subpath).toBe("./package.json");
        expect(packageJson.zshy.exports[subpath]).toBe(target);
        continue;
      }

      expect(Object.keys(target)).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default).toBe(target.import);
      expect(packageJson.zshy.exports[subpath]).toBe(target["@zod/source"]);
    }
  });
});
