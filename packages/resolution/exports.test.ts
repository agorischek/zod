import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

type ConditionalTarget = {
  types: string;
  default: string;
};

type ModuleExport = {
  "@zod/source": string;
  import: ConditionalTarget;
  require: ConditionalTarget;
};

type PackageJson = {
  zshy: { exports: Record<string, string> };
  exports: Record<string, string | ModuleExport>;
};

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../zod");
const packageJson = JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf8")) as PackageJson;

describe("zod package exports", () => {
  it("keeps built and source entry points synchronized", () => {
    expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

    for (const [subpath, source] of Object.entries(packageJson.zshy.exports)) {
      if (subpath === "./package.json" || subpath.includes("*")) continue;

      const target = packageJson.exports[subpath];
      expect(target, subpath).toEqual({
        "@zod/source": source,
        import: {
          types: source.replace("./src/", "./").replace(/\.ts$/, ".d.ts"),
          default: source.replace("./src/", "./").replace(/\.ts$/, ".js"),
        },
        require: {
          types: source.replace("./src/", "./").replace(/\.ts$/, ".d.cts"),
          default: source.replace("./src/", "./").replace(/\.ts$/, ".cjs"),
        },
      });
    }
  });
});
