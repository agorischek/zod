import { expect, expectTypeOf, test } from "vitest";
import * as z from "zod/mini";

test("instanceof emits invalid_type issues", () => {
  class Test {}
  class Subtest extends Test {}

  const schema = z.instanceof(Test, { error: "Expected a Test instance" });

  expect(z.parse(schema, new Subtest())).toBeInstanceOf(Test);
  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<Test>();

  const result = z.safeParse(schema, {});
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.error.issues).toMatchObject([
      {
        code: "invalid_type",
        expected: "Test",
        message: "Expected a Test instance",
        path: [],
      },
    ]);
  }
});
