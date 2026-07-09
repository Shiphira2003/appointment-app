type ApiErrorResponse = {
  message?: string;
};

type ApiFetchOptions = RequestInit & {
  json?: unknown;
};

const BACKEND_PROXY_BASE = "/api/backend";

export async function apiFetch<TResponse>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<TResponse> {
  const { json, headers, ...fetchOptions } = options;

  const response = await fetch(`${BACKEND_PROXY_BASE}${path}`, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...(headers ?? {}),
    },
    body: json !== undefined ? JSON.stringify(json) : fetchOptions.body,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;

    try {
      const errorBody = (await response.json()) as ApiErrorResponse;
      if (errorBody?.message) {
        errorMessage = errorBody.message;
      }
    } catch {
      // Ignore JSON parse errors and use the status-based message.
    }

    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

export async function getBackendHealth() {
  const response = await fetch("/health-backend");
  if (!response.ok) {
    throw new Error("Backend offline");
  }
  return response.json() as Promise<{ status: string; service: string }>;
}

export function getAppointments() {
  return apiFetch<{
    items: Array<{
      id: string;
      scheduledAt: string;
      status: string;
      durationMins: number;
    }>;
  }>("/appointments");
}
