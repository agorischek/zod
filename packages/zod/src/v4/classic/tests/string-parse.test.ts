import { expect, test } from "vitest";

import * as z from "zod/v4";

test("string parsing preserves valid input", () => {
  expect(z.string().parse("hello world")).toBe("hello world");
});
