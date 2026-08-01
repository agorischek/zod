import { expect, expectTypeOf, test } from "vitest";
import * as z from "zod/mini";

test("instanceof validates instances", () => {
  class Test {}
  class Subtest extends Test {}

  const schema = z.instanceof(Test);
  expect(schema.safeParse(new Test())).toMatchObject({ success: true });
  expect(schema.safeParse(new Subtest())).toMatchObject({ success: true });
  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<Test>();
});

test("instanceof reports the class and configured path", () => {
  class Test {}

  const result = z.instanceof(Test, { path: ["value"] }).safeParse({});
  expect(result.error?.issues).toMatchObject([
    {
      code: "invalid_type",
      expected: "Test",
      path: ["value"],
    },
  ]);
});
