import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parse preserves valid strings", () => {
  expect(z.string().parse("hello world")).toBe("hello world");
});

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});
