import frFromCjsSpecifier from "zod/v4/locales/fr.cjs";
import frFromJsSpecifier from "zod/v4/locales/fr.js";
import { expect, test } from "vitest";

test("locale runtime extensions resolve through the source condition", () => {
  expect(frFromJsSpecifier().localeError).toBeTypeOf("function");
  expect(frFromCjsSpecifier().localeError).toBeTypeOf("function");
});
