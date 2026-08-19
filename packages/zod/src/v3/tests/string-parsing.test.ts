import { expect, test } from "vitest";

import { z } from "../index.js";

test("string parsing preserves a valid string", () => {
  const value = "preserved string";

  expect(z.string().parse(value)).toBe(value);
});
