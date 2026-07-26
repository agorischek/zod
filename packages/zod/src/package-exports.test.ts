import { expect, test } from "vitest";
import packageJson from "../package.json" with { type: "json" };

test("conditional exports provide an ESM default fallback", () => {
  for (const [subpath, target] of Object.entries(packageJson.exports)) {
    if (typeof target === "string") continue;

    expect(target.default, `${subpath} should default to its import target`).toBe(target.import);
  }
});
