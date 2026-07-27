import { expect, expectTypeOf, test } from "vitest";
import * as z from "zod/mini";

test("instanceof validation", () => {
  class Test {}
  class Other {}

  const schema = z.instanceof(Test, { error: "Expected a Test instance" });
  const value = new Test();

  expect(z.parse(schema, value)).toBe(value);
  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<Test>();

  const input = new Other();
  const result = z.safeParse(schema, input, { reportInput: true });
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.error.issues[0]).toMatchObject({
      code: "invalid_type",
      expected: "Test",
      input,
      message: "Expected a Test instance",
      path: [],
    });
  }
});

test("instanceof failure aborts later checks", () => {
  class Test {}
  let refinementRan = false;
  const schema = z.instanceof(Test).check(
    z.refine(() => {
      refinementRan = true;
      return true;
    })
  );

  expect(z.safeParse(schema, null).success).toBe(false);
  expect(refinementRan).toBe(false);
});
