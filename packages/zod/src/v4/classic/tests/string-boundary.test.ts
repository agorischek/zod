import { expectTypeOf, test } from "vitest";
import * as z from "zod/v4";

test("string schemas retain their string type boundary", () => {
  const schema = z.string();

  expectTypeOf<z.input<typeof schema>>().toEqualTypeOf<string>();
  expectTypeOf<z.output<typeof schema>>().toEqualTypeOf<string>();
});
