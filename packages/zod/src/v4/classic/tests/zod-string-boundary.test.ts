import { expect, test } from "vitest";

import * as z from "../index.js";
import { isZodString } from "../zod-string-boundary.js";

test("identifies string schemas at an unknown boundary", () => {
  const schema: unknown = z.string();

  expect(isZodString(schema)).toBe(true);
  expect(isZodString(z.number())).toBe(false);
});
