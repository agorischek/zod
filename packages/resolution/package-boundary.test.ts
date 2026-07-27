import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
  default: string;
};

type PackageManifest = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ConditionalExport>;
};

const manifest = JSON.parse(
  readFileSync(new URL("../zod/package.json", import.meta.url), "utf8")
) as PackageManifest;

describe("zod package boundary", () => {
  it("keeps build and published entrypoints synchronized", () => {
    expect(Object.keys(manifest.exports)).toEqual(Object.keys(manifest.zshy.exports));
  });

  it("maps every source entrypoint to complete, ordered runtime fallbacks", () => {
    for (const [specifier, sourceTarget] of Object.entries(manifest.zshy.exports)) {
      if (specifier === "./package.json") {
        expect(manifest.exports[specifier]).toBe(sourceTarget);
        continue;
      }

      const publishedTarget = manifest.exports[specifier];
      expect(typeof publishedTarget).toBe("object");
      if (typeof publishedTarget !== "object") {
        throw new TypeError(`Expected ${specifier} to use conditional exports`);
      }

      const emittedBase = sourceTarget.replace(/^\.\/src/, ".").replace(/\.ts$/, "");
      const isPattern = emittedBase.endsWith("*");

      expect(Object.keys(publishedTarget)).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(publishedTarget).toEqual({
        "@zod/source": sourceTarget,
        types: isPattern ? emittedBase : `${emittedBase}.d.cts`,
        import: isPattern ? emittedBase : `${emittedBase}.js`,
        require: isPattern ? emittedBase : `${emittedBase}.cjs`,
        default: isPattern ? emittedBase : `${emittedBase}.js`,
      });
    }
  });
});
