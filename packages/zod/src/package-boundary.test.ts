import { expect, test } from "vitest";
import packageJson from "../package.json" with { type: "json" };

const sourceExports = packageJson.zshy.exports;
const packageExports = packageJson.exports;

test("source and package export maps stay aligned", () => {
  expect(Object.keys(packageExports)).toEqual(Object.keys(sourceExports));

  for (const [subpath, sourceTarget] of Object.entries(sourceExports)) {
    const packageTarget = packageExports[subpath as keyof typeof packageExports];

    if (typeof packageTarget === "string") {
      expect(packageTarget).toBe(sourceTarget);
    } else {
      expect(packageTarget["@zod/source"]).toBe(sourceTarget);
    }
  }
});

test("code exports provide a default ESM fallback", () => {
  for (const packageTarget of Object.values(packageExports)) {
    if (typeof packageTarget === "string") continue;

    expect(Object.keys(packageTarget)).toEqual(["@zod/source", "types", "import", "require", "default"]);
    expect(packageTarget.default).toBe(packageTarget.import);
  }
});
