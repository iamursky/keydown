/**
 * Keeps post-auth redirects inside the app — mirrors the API's OAuth
 * sanitizer. Only absolute in-app paths pass; full URLs and
 * protocol-relative values ("//evil.com") fall back.
 */
export function sanitizeNextPath(value: string | null, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }

  return value;
}
