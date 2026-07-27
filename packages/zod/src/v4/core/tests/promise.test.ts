import { expect, test } from "vitest";
import * as z from "zod/v4";

test("sync and async validation share Promise result detection", async () => {
  const schema = z
    .string()
    .check(z.property("length", z.number().refine(async (length) => length > 2)))
    .transform(async (value) => value.toUpperCase());

  await expect(schema.parseAsync("valid")).resolves.toBe("VALID");
  await expect(schema.safeParseAsync("no")).resolves.toMatchObject({ success: false });
  expect(() => schema.parse("valid")).toThrow();
});
