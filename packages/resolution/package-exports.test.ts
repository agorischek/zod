import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = Record<"@zod/source" | "types" | "import" | "require" | "default", string>;
type PackageJson = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};
type JsrJson = { exports: Record<string, string> };

const packageJson = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as PackageJson;
const jsrJson = JSON.parse(readFileSync(new URL("../zod/jsr.json", import.meta.url), "utf8")) as JsrJson;

describe("zod package exports", () => {
  it("provides a final ESM fallback for every conditional export", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string") continue;

      expect(Object.keys(target), subpath).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default, subpath).toBe(target.import);
    }
  });

  it("keeps source entry points aligned across package manifests", () => {
    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const npmTarget = packageJson.exports[subpath];
      expect(npmTarget, subpath).toBeDefined();
      expect(typeof npmTarget === "string" ? npmTarget : npmTarget?.["@zod/source"], subpath).toBe(sourceTarget);

      if (!subpath.includes("*")) {
        expect(jsrJson.exports[subpath], subpath).toBe(sourceTarget);
      }
    }
  });
});
