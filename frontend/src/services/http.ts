export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

// Every backend response is wrapped as { status: "success" | "error", message, data }.
type ApiEnvelope<T> = { status: "success" | "error"; message: string; data: T };

function unwrap<T>(res: Response, envelope: ApiEnvelope<T> | null): T {
  if (!res.ok || envelope?.status === "error") {
    throw new ApiError(res.status, envelope?.message ?? "Something went wrong");
  }
  return (envelope?.data ?? null) as T;
}

export async function apiRequest<T>(
  path: string,
  { method = "GET", body }: RequestOptions = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  }

  const envelope = await res.json().catch(() => null);
  return unwrap<T>(res, envelope);
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection and try again.");
  }

  const envelope = await res.json().catch(() => null);
  return unwrap<T>(res, envelope);
}
