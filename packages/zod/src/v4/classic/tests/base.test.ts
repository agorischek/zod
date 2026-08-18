import { expect, test } from "vitest";
import * as z from "zod/v4";

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});

test("string parse preserves a valid string", () => {
  const value = "hello, zod";
  expect(z.string().parse(value)).toBe(value);
});
