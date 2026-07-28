export interface JWTValidationOptions {
  algorithm?: string | null | undefined;
  strict?: boolean | undefined;
}

const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;

export function validateJWT(token: string, options: JWTValidationOptions = {}): boolean {
  if (options.strict && !jwtRegex.test(token)) return false;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;

    const [header] = parts;
    if (!header) return false;

    const base64 = header.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    // @ts-ignore
    const parsedHeader: unknown = JSON.parse(atob(padded));
    if (typeof parsedHeader !== "object" || parsedHeader === null) return false;
    if ("typ" in parsedHeader && parsedHeader.typ !== "JWT") return false;
    if (!("alg" in parsedHeader) || !parsedHeader.alg) return false;
    if (options.algorithm && parsedHeader.alg !== options.algorithm) return false;

    return true;
  } catch {
    return false;
  }
}
