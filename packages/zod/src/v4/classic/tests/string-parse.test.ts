import { expect, test } from "vitest";

import * as z from "zod/v4";

test("parse preserves valid strings", () => {
  expect(z.string().parse("hello world")).toBe("hello world");
});
