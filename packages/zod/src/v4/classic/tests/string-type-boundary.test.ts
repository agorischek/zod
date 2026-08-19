import { expectTypeOf, test } from "vitest";
import * as z from "zod/v4";

test("string schemas preserve their input and output boundaries", () => {
  const schema = z.string();

  expectTypeOf<z.input<typeof schema>>().toEqualTypeOf<string>();
  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<string>();
});
