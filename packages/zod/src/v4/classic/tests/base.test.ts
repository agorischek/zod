import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parsing preserves valid strings", () => {
  expect(z.string().parse("Hello, Zod!")).toBe("Hello, Zod!");
});

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});
