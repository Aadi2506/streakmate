export class ApiClientError extends Error {
    code;
    status;
    details;
    constructor(message, code = "API_ERROR", status = 500, details) {
        super(message);
        this.name = "ApiClientError";
        this.code = code;
        this.status = status;
        this.details = details;
        Object.setPrototypeOf(this, ApiClientError.prototype);
    }
}
let isRefreshing = false;
let refreshPromise = null;
async function attemptTokenRefresh() {
    if (isRefreshing && refreshPromise) {
        return refreshPromise;
    }
    isRefreshing = true;
    refreshPromise = (async () => {
        try {
            const res = await fetch("/api/auth/refresh", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            });
            return res.ok;
        }
        catch {
            return false;
        }
        finally {
            isRefreshing = false;
            refreshPromise = null;
        }
    })();
    return refreshPromise;
}
async function request(endpoint, options = {}, isRetry = false) {
    const { body, headers, ...restOptions } = options;
    const requestHeaders = new Headers(headers);
    let requestBody;
    if (body !== undefined && body !== null) {
        if (typeof body === "string" ||
            body instanceof FormData ||
            body instanceof URLSearchParams ||
            body instanceof Blob) {
            requestBody = body;
        }
        else {
            if (!requestHeaders.has("Content-Type")) {
                requestHeaders.set("Content-Type", "application/json");
            }
            requestBody = JSON.stringify(body);
        }
    }
    const response = await fetch(endpoint, {
        ...restOptions,
        headers: requestHeaders,
        body: requestBody,
        credentials: "include",
    });
    // Handle 401 Unauthorized with token refresh mechanism
    if (response.status === 401 && !isRetry) {
        let errorCode;
        try {
            const cloned = response.clone();
            const errorPayload = await cloned.json();
            errorCode = errorPayload?.error?.code;
        }
        catch {
            // ignore JSON parse error on response clone
        }
        if (errorCode === "TOKEN_EXPIRED") {
            const refreshed = await attemptTokenRefresh();
            if (refreshed) {
                return request(endpoint, options, true);
            }
            if (typeof window !== "undefined") {
                window.location.href = "/login";
            }
            throw new ApiClientError("Session expired. Please log in again.", "TOKEN_EXPIRED", 401);
        }
    }
    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    if (!response.ok) {
        if (isJson) {
            let errorPayload = null;
            try {
                errorPayload = (await response.json());
            }
            catch {
                // Fallback
            }
            const code = errorPayload?.error?.code || `HTTP_${response.status}`;
            const message = errorPayload?.error?.message || response.statusText || "Request failed";
            const details = errorPayload?.error?.details;
            throw new ApiClientError(message, code, response.status, details);
        }
        const text = await response.text();
        throw new ApiClientError(text || response.statusText || "Request failed", `HTTP_${response.status}`, response.status);
    }
    if (response.status === 204) {
        return undefined;
    }
    if (isJson) {
        const json = (await response.json());
        if (typeof json === "object" && json !== null && "success" in json) {
            if (json.success) {
                return json.data;
            }
            const code = json.error?.code || "API_ERROR";
            const message = json.error?.message || "Operation failed";
            const details = json.error?.details;
            throw new ApiClientError(message, code, response.status, details);
        }
        return json;
    }
    return (await response.text());
}
export const apiClient = Object.assign((endpoint, options) => request(endpoint, options), {
    get: (endpoint, options) => request(endpoint, { ...options, method: "GET" }),
    post: (endpoint, body, options) => request(endpoint, { ...options, method: "POST", body }),
    put: (endpoint, body, options) => request(endpoint, { ...options, method: "PUT", body }),
    patch: (endpoint, body, options) => request(endpoint, { ...options, method: "PATCH", body }),
    delete: (endpoint, options) => request(endpoint, { ...options, method: "DELETE" }),
});
export const profileApiClient = {
    getProfile: () => apiClient.get("/api/users/me"),
    updateProfile: (data) => apiClient.patch("/api/users/me", data),
    changePassword: (data) => apiClient.post("/api/users/me/change-password", data),
    deleteAccount: (data) => apiClient.delete("/api/users/me", { body: data }),
};
