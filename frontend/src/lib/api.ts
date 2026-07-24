import type { ApiResponse } from "@/types/cms";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  cache?: RequestCache;
};

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: options.cache ?? "no-store",
  });

  let json: ApiResponse<T> & { details?: unknown } = {
    success: false,
    data: undefined as T,
  };

  try {
    json = await res.json();
  } catch {
    // non-JSON response
  }

  if (!res.ok || json.success === false) {
    throw new ApiError(
      json.message ?? `Request failed (${res.status})`,
      res.status,
      json.details
    );
  }

  return json.data;
}

export { API_URL };
