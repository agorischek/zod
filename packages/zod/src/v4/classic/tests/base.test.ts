import { expect, test } from "vitest";
import * as z from "zod/v4";

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});

test("string parsing preserves valid input", () => {
  const value = "Zod preserves this string.";
  expect(z.string().parse(value)).toBe(value);
});
