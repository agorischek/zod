import { expect, test } from "vitest";
import { fromJSONSchema } from "../from-json-schema.js";
import * as z from "../index.js";

test("JSON Schema inputs and default values use the same JSON normalization", () => {
  const date = new Date("2026-01-02T03:04:05.000Z");
  const value = { date, nested: { value: 1 } };

  const fromSchema = fromJSONSchema({ type: "object", default: value as any });
  expect(fromSchema.parse(undefined)).toEqual({
    date: date.toISOString(),
    nested: { value: 1 },
  });

  expect(z.toJSONSchema(z.any().default(value)).default).toEqual({
    date: date.toISOString(),
    nested: { value: 1 },
  });
  expect(z.toJSONSchema(z.any().prefault(value), { io: "input" }).default).toEqual({
    date: date.toISOString(),
    nested: { value: 1 },
  });
});

test("cyclic JSON Schema input keeps its domain-specific error", () => {
  const input: Record<string, unknown> = { type: "object" };
  input.self = input;

  expect(() => fromJSONSchema(input as any)).toThrow(/not valid JSON/);
});
