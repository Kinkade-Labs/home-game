/** Calls the Worker's API. Same origin, so the session cookie goes along. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly nextAt?: number,
  ) {
    super(message);
  }
}

export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: method === "GET" ? {} : { "Content-Type": "application/json" },
    body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; nextAt?: number };
  if (!response.ok) {
    throw new ApiError(
      data.error ?? `Something went wrong (${response.status}).`,
      response.status,
      data.nextAt,
    );
  }
  return data as T;
}

export const get = <T>(path: string) => api<T>("GET", path);
export const post = <T>(path: string, body?: unknown) => api<T>("POST", path, body);
export const put = <T>(path: string, body: unknown) => api<T>("PUT", path, body);
