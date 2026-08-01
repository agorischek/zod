import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalExport = {
  "@zod/source": string;
  types: string;
  import: string;
  require: string;
};

type ZodPackage = {
  main: string;
  module: string;
  types: string;
  zshy: {
    exports: Record<string, string>;
  };
  exports: Record<string, string | ConditionalExport>;
};

const packagePath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packagePath, "utf8")) as ZodPackage;

describe("Zod package exports", () => {
  it("keeps build inputs and published subpaths aligned", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      const publishedExport = packageJson.exports[subpath];

      if (subpath === "./package.json") {
        expect(publishedExport).toBe(sourceTarget);
        continue;
      }

      expect(publishedExport).toEqual({
        "@zod/source": sourceTarget,
        types: expect.stringMatching(/^\.\//),
        import: expect.stringMatching(/^\.\//),
        require: expect.stringMatching(/^\.\//),
      });
    }
  });

  it("keeps legacy root fields aligned with the root export", () => {
    const rootExport = packageJson.exports["."];
    expect(typeof rootExport).toBe("object");

    if (typeof rootExport === "object") {
      expect({
        main: packageJson.main,
        module: packageJson.module,
        types: packageJson.types,
      }).toEqual({
        main: rootExport.require,
        module: rootExport.import,
        types: rootExport.types,
      });
    }
  });
});
