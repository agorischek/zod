import { expect, test } from "vitest";
import * as z from "zod/v4";

test("z.string().parse preserves valid strings", () => {
  const value = "Zod string: 42!";

  expect(z.string().parse(value)).toBe(value);
});
