const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const baseUrl = (
  configuredApiUrl ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api")
).replace(/\/$/, "");

let accessToken = null;
let refreshPromise = null;
let onAuthFailure = null;

const structuredError = (response, payload) => {
  const error = new Error(payload?.message || "Request failed");
  error.status = response.status;
  error.message = payload?.message || error.message;
  error.errors = payload?.errors || [];
  return error;
};

const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = fetch(`${baseUrl}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.data?.accessToken) {
          throw structuredError(response, payload);
        }
        accessToken = payload.data.accessToken;
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const request = async (path, options = {}, retry = true) => {
  const headers = new Headers(options.headers || {});
  if (options.body !== undefined)
    headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const payload = await response.json().catch(() => ({}));

  if (response.status === 401 && retry && path !== "/auth/refresh") {
    try {
      await refreshAccessToken();
      return request(path, options, false);
    } catch {
      accessToken = null;
      onAuthFailure?.();
    }
  }

  if (!response.ok) throw structuredError(response, payload);
  return payload;
};

export const apiClient = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  delete: (path) => request(path, { method: "DELETE" }),
  setToken: (token) => {
    accessToken = token || null;
  },
  setAuthFailureHandler: (handler) => {
    onAuthFailure = handler;
  },
};
