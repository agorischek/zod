import { expectTypeOf, test } from "vitest";
import * as z from "zod/v4";
import type { SchemaInput, SchemaOutput } from "../type-boundaries.js";

test("keeps schema inputs and outputs distinct at type boundaries", () => {
  const schema = z.string().transform((value) => value.length);

  expectTypeOf<SchemaInput<typeof schema>>().toEqualTypeOf<string>();
  expectTypeOf<SchemaOutput<typeof schema>>().toEqualTypeOf<number>();
});
