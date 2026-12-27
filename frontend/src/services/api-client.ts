export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function errorMessage(payload: unknown, status: number) {
  if (isRecord(payload)) {
    const message = payload.detail ?? payload.message;
    if (typeof message === "string") return message;
  }
  return `The request failed (${status}). Please try again.`;
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function apiRequest(
  path: string,
  init: RequestInit = {},
  apiPrefix = "/api/auth",
): Promise<unknown> {
  const headers = new Headers(init.headers);
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${apiPrefix}${path}`, {
      ...init,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError(
        "Unable to connect to ItzAmatch. Check your connection and try again.",
      );
    }
    throw error;
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      if (response.ok) {
        throw new ApiError("The server returned an invalid response.", response.status);
      }
    }
  }

  if (!response.ok) {
    throw new ApiError(errorMessage(payload, response.status), response.status);
  }
  if (text && payload === null) {
    throw new ApiError("The server returned an invalid response.", response.status);
  }

  return payload;
}
