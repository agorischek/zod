import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parse preserves valid input", () => {
  expect(z.string().parse("representative valid string")).toBe("representative valid string");
});

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});
