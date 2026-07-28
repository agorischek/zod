import { expect, test } from "vitest";

import { getParsedType as getV3ParsedType } from "../v3/helpers/util.js";
import { getParsedType as getV4ParsedType } from "../v4/core/util.js";

const sharedCases: [unknown, string][] = [
  ["value", "string"],
  [Number.NaN, "nan"],
  [42, "number"],
  [42n, "bigint"],
  [true, "boolean"],
  [Symbol.iterator, "symbol"],
  [undefined, "undefined"],
  [null, "null"],
  [[], "array"],
  [new Map(), "map"],
  [new Set(), "set"],
  [new Date(), "date"],
  [Promise.resolve(), "promise"],
  [{}, "object"],
  [() => undefined, "function"],
];

test("v3 and v4 classify shared runtime values consistently", () => {
  for (const [value, expected] of sharedCases) {
    expect(getV3ParsedType(value)).toBe(expected);
    expect(getV4ParsedType(value)).toBe(expected);
  }
});

test.runIf(typeof File !== "undefined")("v4 retains File detection without changing v3", () => {
  const file = new File([], "test.txt");
  expect(getV3ParsedType(file)).toBe("object");
  expect(getV4ParsedType(file)).toBe("file");
});
