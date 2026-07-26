import { expect, test } from "vitest";
import packageJson from "../package.json" with { type: "json" };

function expectRecord(value: unknown): asserts value is Record<string, unknown> {
  expect(value).toBeTypeOf("object");
  expect(value).not.toBeNull();
  expect(Array.isArray(value)).toBe(false);

  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError("Expected a package export condition object");
  }
}

function expectString(value: unknown): asserts value is string {
  expect(value).toBeTypeOf("string");

  if (typeof value !== "string") {
    throw new TypeError("Expected a package export target");
  }
}

test("public exports pair runtimes with matching declaration formats", () => {
  expect(Object.keys(packageJson.exports)).toEqual(Object.keys(packageJson.zshy.exports));

  for (const [subpath, exportValue] of Object.entries(packageJson.exports)) {
    if (subpath === "./package.json") continue;

    expectRecord(exportValue);
    expectRecord(exportValue.import);
    expectRecord(exportValue.require);
    expectString(exportValue.import.types);
    expectString(exportValue.import.default);
    expectString(exportValue.require.types);
    expectString(exportValue.require.default);

    expect(exportValue.import.types).toBe(exportValue.import.default.replace(/\.js$/, ".d.ts"));
    expect(exportValue.require.types).toBe(exportValue.require.default.replace(/\.cjs$/, ".d.cts"));
  }
});
