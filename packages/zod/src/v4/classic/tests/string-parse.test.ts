import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parsing preserves valid strings", () => {
  const value = "representative valid string";

  expect(z.string().parse(value)).toBe(value);
});
