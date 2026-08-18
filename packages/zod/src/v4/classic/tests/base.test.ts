import { expect, test } from "vitest";
import * as z from "zod/v4";

test("test this binding", () => {
  const parse = z.string().parse;
  expect(parse("asdf")).toBe("asdf");
});

test("parses a valid string without changing it", () => {
  const input = "Zod string: valid input 123!";
  expect(z.string().parse(input)).toBe(input);
});
