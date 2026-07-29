import { expect, expectTypeOf, test } from "vitest";
import * as z from "zod/mini";

test("instanceof validates class instances", () => {
  class Test {}
  class Subtest extends Test {}

  const schema = z.instanceof(Test);

  expect(schema.safeParse(new Test()).success).toBe(true);
  expect(schema.safeParse(new Subtest()).success).toBe(true);
  expectTypeOf<z.infer<typeof schema>>().toEqualTypeOf<Test>();
});

test("instanceof reports an invalid_type issue", () => {
  class Test {}

  const result = z.instanceof(Test, { path: ["value"] }).safeParse("not an instance");

  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.error.issues).toMatchObject([
      {
        code: "invalid_type",
        expected: "Test",
        path: ["value"],
      },
    ]);
  }
});
