import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parse preserves valid strings", () => {
  const input = "Hello, Zod!";

  expect(z.string().parse(input)).toBe(input);
});
