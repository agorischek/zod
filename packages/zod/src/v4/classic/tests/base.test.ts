import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parsing preserves valid input", () => {
  expect(z.string().parse("representative value")).toBe("representative value");
});

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});
