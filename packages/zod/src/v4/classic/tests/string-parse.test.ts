import { expect, test } from "vitest";
import { z } from "zod/v4";

test("string parse preserves valid input", () => {
  const input = "hello, world";
  expect(z.string().parse(input)).toBe(input);
});
