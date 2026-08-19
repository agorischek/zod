import { expect, test } from "vitest";

import { projectConfigSchema } from "../index.js";

test("project config accepts normalized known properties", () => {
  expect(projectConfigSchema.parse({ name: " zod ", version: " 4.0.0 ", private: true })).toEqual({
    name: "zod",
    version: "4.0.0",
    private: true,
  });
});

test("project config rejects unknown properties", () => {
  expect(() => projectConfigSchema.parse({ name: "zod", version: "4.0.0", scripts: {} })).toThrow();
});
