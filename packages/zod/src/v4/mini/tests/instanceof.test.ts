import { expect, expectTypeOf, test } from "vitest";
import * as z from "zod/mini";

test("instanceof emits an invalid_type issue", () => {
  class Example {}

  const schema = z.instanceof(Example, { error: "Expected an Example" });
  expect(z.parse(schema, new Example())).toBeInstanceOf(Example);

  const result = z.safeParse(schema, {});
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.error.issues).toEqual([
      expect.objectContaining({
        code: "invalid_type",
        expected: "Example",
        message: "Expected an Example",
        path: [],
      }),
    ]);
  }

  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<Example>();
});

test("instanceof aborts subsequent checks", () => {
  const schema = z.instanceof(Date).check(z.refine<Date>((date) => date.toISOString().length > 0));
  expect(z.safeParse(schema, null).success).toBe(false);
});
