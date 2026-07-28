import { describe, expect, it } from "vitest";
import packageJson from "../zod/package.json";

describe("zod package exports", () => {
  it("keeps build entry points aligned with the public export map", () => {
    expect(Object.keys(packageJson.zshy.exports)).toEqual(Object.keys(packageJson.exports));
  });

  for (const [subpath, target] of Object.entries(packageJson.exports)) {
    if (typeof target === "string") continue;

    it(`provides a default fallback for ${subpath}`, () => {
      expect(target.default).toBe(target.import);
    });
  }
});
