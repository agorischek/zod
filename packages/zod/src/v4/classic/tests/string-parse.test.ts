import { expect, test } from "vitest";

import * as z from "zod/v4";

test("parses a string without modification", () => {
  const input = "Zod preserves this valid string.";
  expect(z.string().parse(input)).toBe(input);
});
