import { expect, test } from "vitest";
import packageJson from "../../package.json" with { type: "json" };

test("runtime exports provide a default fallback", () => {
  for (const [subpath, target] of Object.entries(packageJson.exports)) {
    if (typeof target === "string") continue;

    expect(target, subpath).toHaveProperty("default", target.import);
  }
});
