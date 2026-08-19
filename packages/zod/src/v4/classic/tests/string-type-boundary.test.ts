import { expectTypeOf, test } from "vitest";
import * as z from "../index.js";

test("ZodStringInput is string", () => {
  expectTypeOf<z.ZodStringInput>().toEqualTypeOf<string>();
});
