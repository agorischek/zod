// @ts-ignore TS6133
import { expect, test } from "vitest";

import { ParseStatus, type SyncParseReturnType, isAborted, isDirty, isValid } from "../helpers/parseUtil.js";

test("parseUtil isInvalid should use structural typing", () => {
  // Test for issue #556: https://github.com/colinhacks/zod/issues/556
  const aborted: SyncParseReturnType = { status: "aborted" };
  const dirty: SyncParseReturnType = { status: "dirty", value: "whatever" };
  const valid: SyncParseReturnType = { status: "valid", value: "whatever" };

  expect(isAborted(aborted)).toBe(true);
  expect(isAborted(dirty)).toBe(false);
  expect(isAborted(valid)).toBe(false);

  expect(isDirty(aborted)).toBe(false);
  expect(isDirty(dirty)).toBe(true);
  expect(isDirty(valid)).toBe(false);

  expect(isValid(aborted)).toBe(false);
  expect(isValid(dirty)).toBe(false);
  expect(isValid(valid)).toBe(true);
});

test("ParseStatus.mergeResult propagates parse result status", () => {
  const status = new ParseStatus();

  expect(ParseStatus.mergeResult(status, { status: "valid", value: "valid" })).toBe(true);
  expect(status.value).toBe("valid");

  expect(ParseStatus.mergeResult(status, { status: "dirty", value: "dirty" })).toBe(true);
  expect(status.value).toBe("dirty");

  expect(ParseStatus.mergeResult(status, { status: "aborted" })).toBe(false);
  expect(status.value).toBe("dirty");
});
