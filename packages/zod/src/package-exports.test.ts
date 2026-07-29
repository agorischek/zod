import { describe, expect, it } from "vitest";
import packageManifest from "../package.json" with { type: "json" };

describe("package exports", () => {
  it("provides a final ESM default for every conditional export", () => {
    for (const [subpath, target] of Object.entries(packageManifest.exports)) {
      if (typeof target === "string") continue;

      expect(Object.keys(target), subpath).toEqual(["@zod/source", "types", "import", "require", "default"]);
      expect(target.default, subpath).toBe(target.import);
    }
  });
});
