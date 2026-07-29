import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type PackageExport = {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
};

type ZodPackageJson = {
  exports: Record<string, string | PackageExport>;
  zshy: {
    exports: Record<string, string>;
  };
};

const packageJsonPath = fileURLToPath(new URL("../zod/package.json", import.meta.url));
const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as ZodPackageJson;

describe("Zod package exports", () => {
  it("pairs each concrete ESM and CommonJS entry with matching declarations", () => {
    for (const [subpath, sourceTarget] of Object.entries(packageJson.zshy.exports)) {
      if (subpath === "./package.json" || subpath.includes("*")) {
        continue;
      }

      const buildTarget = sourceTarget.replace(/^\.\/src\//, "./").replace(/\.ts$/, "");
      expect(packageJson.exports[subpath], subpath).toEqual({
        "@zod/source": sourceTarget,
        import: {
          types: `${buildTarget}.d.ts`,
          default: `${buildTarget}.js`,
        },
        require: {
          types: `${buildTarget}.d.cts`,
          default: `${buildTarget}.cjs`,
        },
      });
    }
  });
});
