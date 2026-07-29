import { expect, test } from "vitest";

import { isValidBase64, isValidBase64URL, regexes } from "../index.js";

const base64Cases = [
  ["", true],
  ["SGVsbG8gd29ybGQ=", true],
  ["SGVsbG8gd29ybGQ", false],
  ["SGVs bG8gd29ybGQ=", false],
  ["A===", false],
] as const;

const base64URLCases = [
  ["", true],
  ["SGVsbG8gd29ybGQ", true],
  ["w7_Dv8O-w74K", true],
  ["SGVsbG8gd29ybGQ=", false],
  ["12345", false],
] as const;

test("base64 schemas use the shared regex validator", () => {
  for (const [input, expected] of base64Cases) {
    expect(regexes.isValidBase64(input)).toBe(expected);
    expect(isValidBase64(input)).toBe(expected);
  }
});

test("base64url schemas use the shared regex validator", () => {
  for (const [input, expected] of base64URLCases) {
    expect(regexes.isValidBase64URL(input)).toBe(expected);
    expect(isValidBase64URL(input)).toBe(expected);
  }
});
