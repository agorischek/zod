import { expect, test } from "vitest";

import * as z from "zod/v4";

test("validates synchronous schemas", () => {
  const schema = z.string();
  const success = schema["~standard"].validate("asdf");
  const failure = schema["~standard"].validate(12);

  expect(success).not.toBeInstanceOf(Promise);
  expect(success).toEqual({ value: "asdf" });
  expect(failure).not.toBeInstanceOf(Promise);
  expect(failure).toMatchObject({
    issues: [{ code: "invalid_type", expected: "string", path: [] }],
  });
});

test("validates asynchronous schemas", async () => {
  const schema = z.string().refine(async (val) => val.length > 5);
  const success = schema["~standard"].validate("234134134");
  const failure = schema["~standard"].validate("short");

  expect(success).toBeInstanceOf(Promise);
  await expect(success).resolves.toEqual({ value: "234134134" });
  expect(failure).toBeInstanceOf(Promise);
  await expect(failure).resolves.toMatchObject({
    issues: [{ code: "custom", path: [] }],
  });
});

test("preserves validator exceptions", async () => {
  const error = new Error("validation failed");
  const schema = z.string().refine(() => {
    throw error;
  });

  const result = schema["~standard"].validate("value");
  expect(result).toBeInstanceOf(Promise);
  await expect(result).rejects.toBe(error);
});

test("schemas conform to StandardJSONSchemaV1", async () => {
  const schema = z.codec(z.string(), z.number(), {
    decode: (str) => Number.parseFloat(str),
    encode: (num) => num.toString(),
  });
  expect(schema["~standard"].validate).toBeTypeOf("function");
  expect(await schema["~standard"].validate("42")).toMatchInlineSnapshot(`
		{
		  "value": 42,
		}
	`);
  expect(schema["~standard"].jsonSchema.input({ target: "draft-2020-12" })).toMatchInlineSnapshot(`
		{
		  "$schema": "https://json-schema.org/draft/2020-12/schema",
		  "type": "string",
		}
	`);
  expect(schema["~standard"].jsonSchema.output({ target: "draft-2020-12" })).toMatchInlineSnapshot(`
		{
		  "$schema": "https://json-schema.org/draft/2020-12/schema",
		  "type": "number",
		}
	`);
});

test(".toJSONSchema() returns StandardJSONSchemaV1", async () => {
  const codec = z.codec(z.string(), z.number(), {
    decode: (str) => Number.parseFloat(str),
    encode: (num) => num.toString(),
  });
  const result = codec.toJSONSchema();
  expect(result["~standard"].validate).toBeTypeOf("function");
  expect(await result["~standard"].validate("42")).toMatchInlineSnapshot(`
		{
		  "value": 42,
		}
	`);
  expect(result["~standard"].jsonSchema.input({ target: "draft-2020-12" })).toMatchInlineSnapshot(`
		{
		  "$schema": "https://json-schema.org/draft/2020-12/schema",
		  "type": "string",
		}
	`);
  expect(result["~standard"].jsonSchema.output({ target: "draft-2020-12" })).toMatchInlineSnapshot(`
		{
		  "$schema": "https://json-schema.org/draft/2020-12/schema",
		  "type": "number",
		}
	`);
});

test("z.toJSONSchema() returns StandardJSONSchemaV1", async () => {
  const codec = z.codec(z.string(), z.number(), {
    decode: (str) => Number.parseFloat(str),
    encode: (num) => num.toString(),
  });
  const result = z.toJSONSchema(codec);
  expect(result["~standard"].validate).toBeTypeOf("function");
  expect(await result["~standard"].validate("42")).toMatchInlineSnapshot(`
		{
		  "value": 42,
		}
	`);
  expect(result["~standard"].jsonSchema.input({ target: "draft-2020-12" })).toMatchInlineSnapshot(`
		{
		  "$schema": "https://json-schema.org/draft/2020-12/schema",
		  "type": "string",
		}
	`);
  expect(result["~standard"].jsonSchema.output({ target: "draft-2020-12" })).toMatchInlineSnapshot(`
		{
		  "$schema": "https://json-schema.org/draft/2020-12/schema",
		  "type": "number",
		}
	`);
});
