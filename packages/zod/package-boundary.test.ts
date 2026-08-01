import { expect, test } from "vitest";
import packageJson from "./package.json" with { type: "json" };

test("npm exports stay aligned with source exports", () => {
  const sourceExports: Record<string, string> = packageJson.zshy.exports;
  const npmExports: Record<string, string | Record<string, string>> = packageJson.exports;

  expect(Object.keys(npmExports)).toEqual(Object.keys(sourceExports));

  for (const [subpath, source] of Object.entries(sourceExports)) {
    const target = npmExports[subpath];

    if (typeof target === "string") {
      expect(target).toBe(source);
      continue;
    }

    expect(target).toEqual({
      "@zod/source": source,
      types: expect.any(String),
      import: expect.any(String),
      require: expect.any(String),
      default: expect.any(String),
    });
    expect(target?.default).toBe(target?.import);
    expect(Object.keys(target ?? {}).slice(-1)).toEqual(["default"]);
  }
});
