import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type Conditions = {
  types: string;
  default: string;
};

type PublicExport = {
  "@zod/source": string;
  import: Conditions;
  require: Conditions;
};

type ZodPackage = {
  exports: Record<string, string | PublicExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packagePath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packagePath, "utf8")) as ZodPackage;

describe("zod package exports", () => {
  it("keeps the npm and source export surfaces aligned", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));
  });

  it("uses declarations that match each runtime module format", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string" || subpath.includes("*")) {
        continue;
      }

      const buildBase = target["@zod/source"].replace(/^\.\/src/, "").replace(/\.ts$/, "");
      expect(target.import, subpath).toEqual({
        types: `.${buildBase}.d.ts`,
        default: `.${buildBase}.js`,
      });
      expect(target.require, subpath).toEqual({
        types: `.${buildBase}.d.cts`,
        default: `.${buildBase}.cjs`,
      });
    }
  });
});
