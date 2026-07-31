export interface JWTValidationOptions {
  algorithm?: string | null | undefined;
  tokenPattern?: RegExp | undefined;
  headerEncoding?: "base64" | "base64url" | undefined;
}

function normalizeBase64url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
}

export function isValidJWT(token: string, options: JWTValidationOptions = {}): boolean {
  if (options.tokenPattern) {
    options.tokenPattern.lastIndex = 0;
    if (!options.tokenPattern.test(token)) return false;
  }

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const header = parts[0];
  if (!header) return false;

  try {
    const encodedHeader = options.headerEncoding === "base64url" ? normalizeBase64url(header) : header;
    const parsedHeader: unknown = JSON.parse(atob(encodedHeader));
    if (typeof parsedHeader !== "object" || parsedHeader === null) return false;

    const headerRecord = parsedHeader as Record<string, unknown>;
    if ("typ" in headerRecord && headerRecord.typ !== "JWT") return false;
    if (!headerRecord.alg) return false;
    if (options.algorithm && headerRecord.alg !== options.algorithm) return false;
    return true;
  } catch {
    return false;
  }
}
