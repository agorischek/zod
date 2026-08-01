export function isValidJWTHeader(header: unknown, algorithm?: string | null): boolean {
  if (typeof header !== "object" || header === null) return false;

  const candidate = header as { alg?: unknown; typ?: unknown };
  if ("typ" in candidate && candidate.typ !== "JWT") return false;
  if (!candidate.alg) return false;
  if (algorithm && candidate.alg !== algorithm) return false;
  return true;
}
