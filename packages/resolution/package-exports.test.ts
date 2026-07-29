import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  import: {
    types: string;
    default: string;
  };
  require: {
    types: string;
    default: string;
  };
};

type PackageManifest = {
  zshy: {
    exports: Record<string, string>;
  };
  exports: Record<string, string | ConditionalExport>;
};

const manifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as PackageManifest;

describe("zod package exports", () => {
  it("pairs each runtime format with its matching declaration format", () => {
    expect(Object.keys(manifest.exports)).toEqual(Object.keys(manifest.zshy.exports));

    for (const [subpath, target] of Object.entries(manifest.exports)) {
      if (subpath === "./package.json") continue;
      if (typeof target === "string") throw new Error(`Expected ${subpath} to use conditional exports`);

      expect(target["@zod/source"]).toBe(manifest.zshy.exports[subpath]);
      expect(target).not.toHaveProperty("types");
      expect(target.import.default).toMatch(/\.js$|\*$/);
      expect(target.require.default).toMatch(/\.cjs$|\*$/);

      if (subpath === "./v4/locales/*") {
        expect(target.import.types).toBe("./v4/locales/*");
        expect(target.require.types).toBe("./v4/locales/*");
      } else {
        expect(target.import.types).toMatch(/\.d\.ts$/);
        expect(target.require.types).toMatch(/\.d\.cts$/);
      }
    }
  });
});
