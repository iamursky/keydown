import type { IOkResponse, TClientErrorBody } from "@keydown/schemas";

import { apiFetch } from "@/api/apiFetch";

interface ILogErrorParams {
  error: {
    message: string;
    stack: string | undefined;
  };
  context?: Record<string, string>;
}

export async function logError({ error, context }: ILogErrorParams) {
  if (process.env.NODE_ENV !== "production") {
    console.error("[logError]", error.message, context);
    return;
  }

  const url = typeof window !== "undefined" ? window.location.href : "";
  const userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "";

  const fullContext: Record<string, string> = {
    ...(context ?? {}),
    ...(url ? { url } : {}),
    ...(userAgent ? { userAgent } : {}),
  };

  const body: TClientErrorBody = {
    error: { message: error.message, stack: error.stack },
    context: fullContext,
  };

  try {
    await apiFetch<IOkResponse>("/client-errors", {
      method: "POST",
      body,
    });
  } catch (reportError) {
    console.error("[logError] failed to report error:", reportError);
  }
}
