import { expect, test } from "vitest";

import * as z from "zod/v4";

test("string parse preserves valid input", () => {
  expect(z.string().parse("hello, Zod!")).toBe("hello, Zod!");
});
