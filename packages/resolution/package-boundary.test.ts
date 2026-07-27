import { describe, expect, it } from "vitest";
import jsrPackage from "../zod/jsr.json" with { type: "json" };
import zodPackage from "../zod/package.json" with { type: "json" };

describe("Zod package boundary", () => {
  it("provides an ESM fallback for every conditional npm export", () => {
    for (const [subpath, target] of Object.entries(zodPackage.exports)) {
      if (typeof target === "string") continue;

      expect(Object.keys(target), subpath).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default, subpath).toBe(target.import);
    }
  });

  it("keeps public source entry points aligned across npm, zshy, and JSR", () => {
    for (const [subpath, sourceTarget] of Object.entries(zodPackage.zshy.exports)) {
      const npmTarget = zodPackage.exports[subpath as keyof typeof zodPackage.exports];

      if (typeof npmTarget === "string") {
        expect(npmTarget, subpath).toBe(sourceTarget);
      } else {
        expect(npmTarget?.["@zod/source"], subpath).toBe(sourceTarget);
      }

      if (!subpath.includes("*")) {
        expect(jsrPackage.exports[subpath as keyof typeof jsrPackage.exports], subpath).toBe(sourceTarget);
      }
    }
  });
});
