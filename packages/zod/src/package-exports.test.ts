import { expect, test } from "vitest";
import packageJson from "../package.json" with { type: "json" };

test("conditional package exports have a final ESM fallback", () => {
  for (const [subpath, conditions] of Object.entries(packageJson.exports)) {
    if (typeof conditions === "string") continue;

    expect(conditions.default, subpath).toBe(conditions.import);
    expect(Object.keys(conditions).at(-1), subpath).toBe("default");
  }
});
