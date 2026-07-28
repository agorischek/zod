import type * as errors from "./errors.js";
import type * as schemas from "./schemas.js";
import { issue as normalizeIssue } from "./util.js";

type MutableRefinementIssue = Record<string, unknown> & {
  fatal?: unknown;
  continue?: boolean | undefined;
  code?: string | undefined;
  input?: unknown;
  inst?: errors.$ZodRawIssue["inst"];
};

interface AddIssueOptions {
  inst: errors.$ZodRawIssue["inst"];
  definition: unknown;
  defaultContinue?: boolean | undefined;
}

export function addIssue(
  payload: schemas.ParsePayload,
  issue: string | object,
  options: AddIssueOptions
): void {
  if (typeof issue === "string") {
    payload.issues.push(normalizeIssue(issue, payload.value, options.definition));
    return;
  }

  const normalizedIssue = issue as MutableRefinementIssue;
  if (normalizedIssue.fatal) normalizedIssue.continue = false;
  normalizedIssue.code ??= "custom";
  normalizedIssue.input ??= payload.value;
  normalizedIssue.inst ??= options.inst;
  normalizedIssue.continue ??= options.defaultContinue;
  payload.issues.push(normalizeIssue(normalizedIssue as errors.$ZodRawIssue));
}
