import { expect, test } from "vitest";
import * as z from "zod/v4";

test("string schemas retain their input and output boundary", () => {
  const schema: z.ZodType<string, string> = z.string();

  expect(schema.parse("zod")).toBe("zod");
});
