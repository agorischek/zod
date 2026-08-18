import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string parse preserves a valid string", () => {
  expect(z.string().parse("Hello, Zod! 123")).toBe("Hello, Zod! 123");
});
