export function toStandardSchemaResult<Output, Issues>(
  result:
    | { readonly success: true; readonly data: Output }
    | { readonly success: false; readonly error: { readonly issues: Issues } }
): { value: Output } | { issues: Issues } {
  return result.success ? { value: result.data } : { issues: result.error.issues };
}
