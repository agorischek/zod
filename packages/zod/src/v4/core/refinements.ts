import type * as checks from "./checks.js";
import type * as errors from "./errors.js";
import type * as schemas from "./schemas.js";
import { issue } from "./util.js";

type RefinementIssue = Record<string, unknown> & {
  code?: errors.$ZodIssue["code"];
  continue?: boolean;
  fatal?: boolean;
  input?: unknown;
  inst?: schemas.$ZodType | checks.$ZodCheck;
};

interface AddIssueOptions {
  inst: schemas.$ZodType | checks.$ZodCheck;
  stringInst?: unknown;
  continueDefault?: boolean;
}

export function addIssue(
  payload: schemas.ParsePayload,
  issueData: string | object,
  options: AddIssueOptions
): void {
  if (typeof issueData === "string") {
    payload.issues.push(issue(issueData, payload.value, options.stringInst ?? options.inst));
    return;
  }

  const rawIssue = issueData as RefinementIssue;
  if (rawIssue.fatal) rawIssue.continue = false;
  rawIssue.code ??= "custom";
  rawIssue.input ??= payload.value;
  rawIssue.inst ??= options.inst;
  rawIssue.continue ??= options.continueDefault;
  payload.issues.push(issue(rawIssue as errors.$ZodRawIssue));
}
