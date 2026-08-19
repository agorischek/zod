import { expect, test } from "vitest";

import { z } from "../index.js";

test("string parsing preserves valid strings", () => {
  const value = "Zod preserves this valid string.";

  expect(z.string().parse(value)).toBe(value);
});
