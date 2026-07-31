import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json";

describe("zod package exports", () => {
  it("uses module-specific declarations for every explicit code entrypoint", () => {
    for (const [subpath, target] of Object.entries(packageJson.exports)) {
      if (typeof target === "string" || subpath.includes("*")) {
        continue;
      }

      const source = packageJson.zshy.exports[subpath as keyof typeof packageJson.zshy.exports];
      const output = source.replace("./src", ".").replace(/\.ts$/, "");

      expect(target).toEqual({
        "@zod/source": source,
        import: {
          types: `${output}.d.ts`,
          default: `${output}.js`,
        },
        require: {
          types: `${output}.d.cts`,
          default: `${output}.cjs`,
        },
      });
    }
  });
});
