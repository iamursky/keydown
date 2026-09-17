import type { IApiErrorBody } from "@keydown/schemas";

export class ApiFetchError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
    this.name = "ApiFetchError";
  }
}

export async function parseApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let parsed: IApiErrorBody | null = null;

    try {
      parsed = (await response.json()) as IApiErrorBody;
    } catch {
      // Non-JSON error body (proxy error page, etc.)
    }

    throw new ApiFetchError(
      parsed?.error?.code ?? "http_error",
      parsed?.error?.message ?? `HTTP ${response.status}`,
      response.status,
    );
  }

  return (await response.json()) as T;
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiFetchError && error.status === 401;
}
