const jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;

export function isValidJWT(
  token: string,
  options: { algorithm?: string | null; requireValidSegments?: boolean } = {}
): boolean {
  if (options.requireValidSegments && !jwtRegex.test(token)) return false;

  try {
    const tokenParts = token.split(".");
    if (tokenParts.length !== 3) return false;

    const [header] = tokenParts;
    if (!header) return false;

    const base64 = header.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    // @ts-ignore atob is available in all supported runtimes
    const decoded: unknown = JSON.parse(atob(padded));

    if (typeof decoded !== "object" || decoded === null) return false;
    if ("typ" in decoded && decoded.typ !== "JWT") return false;
    if (!("alg" in decoded) || !decoded.alg) return false;
    if (options.algorithm && decoded.alg !== options.algorithm) return false;

    return true;
  } catch {
    return false;
  }
}
