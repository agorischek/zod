import { expect, expectTypeOf, test } from "vitest";
import * as z from "zod/mini";

test("instanceof validates instances and reports class names", () => {
  class Test {}
  class Subtest extends Test {}

  const schema = z.instanceof(Test);

  expect(z.parse(schema, new Test())).toBeInstanceOf(Test);
  expect(z.parse(schema, new Subtest())).toBeInstanceOf(Subtest);
  expect(z.safeParse(schema, 12)).toMatchObject({
    success: false,
    error: {
      issues: [{ code: "invalid_type", expected: "Test", path: [] }],
    },
  });
  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<Test>();
});

test("instanceof preserves custom errors and paths", () => {
  class Test {}
  const result = z.safeParse(z.instanceof(Test, { error: "Wrong class", path: ["value"] }), {});

  expect(result).toMatchObject({
    success: false,
    error: {
      issues: [{ code: "invalid_type", expected: "Test", message: "Wrong class", path: ["value"] }],
    },
  });
});
