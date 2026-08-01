import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type PackageManifest = {
  exports: Record<string, string | ConditionalExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

type JsrManifest = {
  exports: Record<string, string>;
};

const packageJson: PackageManifest = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const jsrJson: JsrManifest = JSON.parse(readFileSync(new URL("./jsr.json", import.meta.url), "utf8"));

describe("package boundary", () => {
  it("keeps public npm exports aligned with source-mode and JSR exports", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const npmTarget = packageJson.exports[subpath];

      if (typeof npmTarget === "string") {
        expect(npmTarget).toBe(sourceTarget);
      } else {
        expect(Object.keys(npmTarget)).toEqual(["@zod/source", "types", "import", "require"]);
        expect(npmTarget["@zod/source"]).toBe(sourceTarget);
      }

      if (!subpath.includes("*")) {
        expect(jsrJson.exports[subpath]).toBe(sourceTarget);
        expect(existsSync(new URL(sourceTarget, import.meta.url))).toBe(true);
      }
    }
  });
});
