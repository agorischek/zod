import type * as checks from "./checks.js";
import type * as errors from "./errors.js";
import type * as schemas from "./schemas.js";
import * as util from "./util.js";

type RefinementIssue = util.Writeable<errors.$ZodRawIssue> & { fatal?: boolean };

interface IssueNormalizationOptions {
  defaultContinue?: boolean;
  legacyInst?: unknown;
}

export function addIssueToPayload(
  payload: schemas.ParsePayload,
  issue: string | object,
  inst: schemas.$ZodType | checks.$ZodCheck,
  options: IssueNormalizationOptions = {}
): void {
  if (typeof issue === "string") {
    payload.issues.push(util.issue(issue, payload.value, options.legacyInst ?? inst));
    return;
  }

  const normalized = issue as RefinementIssue;
  if (normalized.fatal) normalized.continue = false;
  normalized.code ??= "custom";
  normalized.input ??= payload.value;
  normalized.inst ??= inst;
  if (normalized.continue === undefined && options.defaultContinue !== undefined) {
    normalized.continue = options.defaultContinue;
  }
  payload.issues.push(util.issue(normalized));
}
