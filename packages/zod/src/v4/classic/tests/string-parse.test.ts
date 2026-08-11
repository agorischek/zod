import { expect, test } from "vitest";

import * as z from "../index.js";

test("string parsing preserves valid input", () => {
  const input = "Zod keeps this string unchanged";

  expect(z.string().parse(input)).toBe(input);
});
