
import axios from "axios";

export const TOKEN_KEY = "student-ai-os-access-token";

const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8001",

  timeout:
    Number(import.meta.env.VITE_API_TIMEOUT) ||
    15000,

  headers: {
    Accept: "application/json",
  },
});

// REQUEST INTERCEPTOR

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR

apiClient.interceptors.response.use(
  (response) => response,

  (error) => {
    const url = error.config?.url || "";

    const isAuthRequest =
      url.endsWith("/auth/login") ||
      url.endsWith("/auth/register");

    const currentToken =
      localStorage.getItem(TOKEN_KEY);

    const requestToken =
      error.config?.headers?.Authorization;

    if (
      error.response?.status === 401 &&
      !isAuthRequest &&
      currentToken &&
      requestToken === `Bearer ${currentToken}`
    ) {
      localStorage.removeItem(TOKEN_KEY);

      window.dispatchEvent(
        new Event("auth:expired")
      );
    }

    return Promise.reject(error);
  }
);

// ERROR HANDLER

export function getApiError(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = item.loc?.slice(1).join(".");

        return field
          ? `${field}: ${item.msg}`
          : item.msg;
      })
      .join(", ");
  }

  if (error.code === "ECONNABORTED") {
    return "Request timed out. Please try again.";
  }

  if (!error.response) {
    return error.message && !error.isAxiosError
      ? error.message
      : "Unable to connect to the backend.";
  }

  return error.message || "Something went wrong.";
}

export default apiClient;
