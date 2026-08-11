import { expect, test } from "vitest";

import * as z from "zod/v4";

test("z.string().parse preserves a valid string", () => {
  expect(z.string().parse("hello world")).toBe("hello world");
});
