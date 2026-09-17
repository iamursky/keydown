import { parseApiResponse } from "./apiError";

type TApiMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface IApiFetchOptions {
  method?: TApiMethod;
  body?: unknown;
  formData?: FormData;
  signal?: AbortSignal;
}

/**
 * Browser-side API client. Requests go to the same-origin `/api/*` path,
 * which next.config rewrites to the NestJS service (stripping the /api
 * marker) — the `__session` cookie rides along as a first-party cookie.
 * The `/api` prefix lives ONLY here on the app origin, never on the API.
 */
export async function apiFetch<T>(
  path: string,
  options: IApiFetchOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;

  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const response = await fetch(`/api${path}`, {
    method: options.method ?? "GET",
    headers,
    body,
    credentials: "same-origin",
    signal: options.signal,
  });

  return parseApiResponse<T>(response);
}
