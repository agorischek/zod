import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parsing preserves valid strings", () => {
  const input = "hello, Zod!";
  expect(z.string().parse(input)).toBe(input);
});

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});
