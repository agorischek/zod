import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parsing preserves valid input", () => {
  const input = "representative valid string";
  expect(z.string().parse(input)).toBe(input);
});

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});
