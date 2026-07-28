export function normalizeBase64url(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  return base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
}
