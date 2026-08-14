import { expect, test } from "vitest";

import * as z from "../index.js";

test("string parse preserves valid input", () => {
  const input = "Zod preserves this string";

  expect(z.string().parse(input)).toBe(input);
});
