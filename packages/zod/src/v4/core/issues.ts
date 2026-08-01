import type * as errors from "./errors.js";

type CheckIssuePayload = { issues: errors.$ZodRawIssue[] };
type CheckIssueInstance = { _zod: { def: { abort?: boolean | undefined } } };

export function addCheckIssue(
  payload: CheckIssuePayload,
  issue: errors.$ZodRawIssue,
  inst: CheckIssueInstance
): void {
  payload.issues.push({
    ...issue,
    inst,
    continue: !inst._zod.def.abort,
  });
}
