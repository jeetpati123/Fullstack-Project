import { authStore } from "./storage.js";

export type ApiError = { message: string };

// Closure capturing base URL + token getter (mandatory advanced JS requirement).
const apiClient = (() => {
  const baseUrl = "http://localhost:5000/api";
  const getToken = () => authStore.get()?.token ?? "";

  const apiFetch = async <TResponse>(
    path: string,
    options: RequestInit & { json?: unknown } = {}
  ): Promise<TResponse> => {
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string> | undefined),
      Accept: "application/json"
    };

    if (options.json !== undefined) headers["Content-Type"] = "application/json";
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      body: options.json !== undefined ? JSON.stringify(options.json) : options.body
    });

    const contentType = res.headers.get("content-type") ?? "";
    const data = contentType.includes("application/json") ? ((await res.json()) as unknown) : await res.text();

    if (!res.ok) {
      const msg =
        typeof data === "object" && data && "message" in data ? String((data as ApiError).message) : "Request failed";
      throw new Error(msg);
    }

    return data as TResponse;
  };

  return { apiFetch };
})();

export const apiFetch = apiClient.apiFetch;

