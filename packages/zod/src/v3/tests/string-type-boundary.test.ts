import { expect, test } from "vitest";
import { z } from "..";

test("string schemas retain their string input boundary", () => {
  const schema: z.ZodType<string, z.ZodStringDef, z.ZodStringInput> = z.string();

  expect(schema.parse("zod")).toBe("zod");
});
