export type StandardSchemaResult<Output, Issue> = { value: Output } | { issues: ReadonlyArray<Issue> };

export function standardSchemaResult<Output, Issue>(
  valid: boolean,
  value: () => Output,
  issues: ReadonlyArray<Issue>
): StandardSchemaResult<Output, Issue> {
  return valid ? { value: value() } : { issues };
}
