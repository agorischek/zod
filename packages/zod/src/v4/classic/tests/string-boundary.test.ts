import { expect, expectTypeOf, test } from "vitest";
import * as z from "zod/v4";

test("ZodString accepts and produces strings", () => {
  const schema: z.ZodString = z.string();

  expectTypeOf<z.input<typeof schema>>().toEqualTypeOf<string>();
  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<string>();
  expect(schema.parse("valid")).toBe("valid");
});
