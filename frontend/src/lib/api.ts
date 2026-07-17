const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export class ApiClientError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiClientError";
  }
}

type ApiEnvelope<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

function getAuthHeaders(): HeadersInit {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("eduaz_token");
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

/** Unwrap `{ success, data }` envelopes from the Express API. */
function unwrap<T>(json: unknown): T {
  if (json && typeof json === "object" && "data" in json) {
    const envelope = json as ApiEnvelope<T>;
    // Paginated list: attach pagination onto a synthetic shape when callers expect PaginatedResponse
    if (envelope.pagination && Array.isArray(envelope.data)) {
      return {
        data: envelope.data,
        total: envelope.pagination.total,
        page: envelope.pagination.page,
        limit: envelope.pagination.limit,
      } as T;
    }
    return envelope.data as T;
  }
  return json as T;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T | null> {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
        ...options.headers,
      },
      next: options.next ?? { revalidate: 60 },
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new ApiClientError(res.statusText || "Xəta baş verdi", res.status);
    }
    if (res.status === 204) return null as T;
    const json = await res.json();
    return unwrap<T>(json);
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    console.warn("[api] Backend əlçatan deyil:", path);
    return null;
  }
}

export async function apiFetchClient<T>(
  path: string,
  options: RequestInit = {}
): Promise<T | null> {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
        ...options.headers,
      },
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      throw new ApiClientError(body.message ?? "Xəta baş verdi", res.status);
    }
    if (res.status === 204) return null as T;
    const json = await res.json();
    return unwrap<T>(json);
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    return null;
  }
}

export { API_URL };
