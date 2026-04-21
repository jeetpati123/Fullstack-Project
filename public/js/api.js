import { authStore } from "./storage.js";
// Closure capturing base URL + token getter (mandatory advanced JS requirement).
const apiClient = (() => {
    const baseUrl = "http://localhost:5000/api";
    const getToken = () => authStore.get()?.token ?? "";
    const apiFetch = async (path, options = {}) => {
        const headers = {
            ...options.headers,
            Accept: "application/json"
        };
        if (options.json !== undefined)
            headers["Content-Type"] = "application/json";
        const token = getToken();
        if (token)
            headers.Authorization = `Bearer ${token}`;
        const res = await fetch(`${baseUrl}${path}`, {
            ...options,
            headers,
            body: options.json !== undefined ? JSON.stringify(options.json) : options.body
        });
        const contentType = res.headers.get("content-type") ?? "";
        const data = contentType.includes("application/json") ? (await res.json()) : await res.text();
        if (!res.ok) {
            const msg = typeof data === "object" && data && "message" in data ? String(data.message) : "Request failed";
            throw new Error(msg);
        }
        return data;
    };
    return { apiFetch };
})();
export const apiFetch = apiClient.apiFetch;
