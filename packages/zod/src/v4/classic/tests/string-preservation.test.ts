import { expect, test } from "vitest";
import { z } from "zod/v4";

test("string parse preserves valid strings", () => {
  const value = "Hello, Zod! 123";

  expect(z.string().parse(value)).toBe(value);
});
