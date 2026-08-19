import { expect, test } from "vitest";
import * as z from "zod/v4";

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});

test("parses a valid string without modification", () => {
  const value = "Zod string: 42!";
  expect(z.string().parse(value)).toBe(value);
});
