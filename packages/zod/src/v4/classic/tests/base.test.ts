import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parsing preserves a valid string", () => {
  expect(z.string().parse("hello, Zod!")).toBe("hello, Zod!");
});

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});
