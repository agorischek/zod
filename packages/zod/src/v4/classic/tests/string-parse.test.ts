import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parsing preserves a valid string", () => {
  const value = "Hello, Zod!";

  expect(z.string().parse(value)).toBe(value);
});
