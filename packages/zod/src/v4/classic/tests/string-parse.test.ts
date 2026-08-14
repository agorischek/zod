import { expect, test } from "vitest";
import * as z from "zod/v4";

test("z.string().parse preserves valid strings", () => {
  const input = "a representative valid string";

  expect(z.string().parse(input)).toBe(input);
});
