import { expect, test } from "vitest";
import { z } from "zod/v4";

test("string parse preserves a valid string", () => {
  const value = "preserved-string";

  expect(z.string().parse(value)).toBe(value);
});
