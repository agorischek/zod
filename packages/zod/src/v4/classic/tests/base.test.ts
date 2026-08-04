import { expect, test } from "vitest";
import * as z from "zod/v4";

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});

test("string parsing preserves valid input", () => {
  const input = "  Zod strings stay intact!  ";
  expect(z.string().parse(input)).toBe(input);
});
