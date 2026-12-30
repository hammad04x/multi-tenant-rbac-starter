import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1/",
  timeout: 120000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getOrCreateDeviceId = () => {
  if (typeof window === "undefined") return null;
  let id = localStorage.getItem("admin_panel_device_id");
  if (!id) {
    id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `dev_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem("admin_panel_device_id", id);
  }
  return id;
};

apiClient.interceptors.request.use(
  (config) => {
    const deviceId = getOrCreateDeviceId();
    if (deviceId) {
      config.headers = config.headers || {};
      config.headers["x-device-id"] = deviceId;
    }
    if (typeof FormData !== "undefined" && config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const url = error.config?.url || "";
      const isAuthCheck =
        url.includes("hotel-admin/auth/me") ||
        url.includes("hotel-admin/auth/login") ||
        url.includes("hotel-admin/auth/signup") ||
        url.includes("hotel-admin/auth/forgot-password") ||
        url.includes("hotel-admin/auth/verify-reset-otp") ||
        url.includes("hotel-admin/auth/reset-password");
      const publicRoutes = ["/", "/login", "/signup", "/forgot-password", "/404"];
      const currentPath =
        typeof window !== "undefined"
          ? window.location.pathname.replace(/\/$/, "") || "/"
          : "";
      const isPublic = publicRoutes.includes(currentPath);

      if (!isAuthCheck && typeof window !== "undefined" && !isPublic) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const getReadableApiError = (err) => {
  const responseData = err?.response?.data;
  if (responseData) {
    if (typeof responseData === "string") {
      if (!responseData.includes("<!DOCTYPE") && !responseData.includes("<html") && responseData.trim()) {
        return responseData.trim();
      }
    } else if (typeof responseData === "object") {
      if (Array.isArray(responseData.errors) && responseData.errors.length > 0) {
        const firstErr = responseData.errors[0];
        if (firstErr?.message) return firstErr.message;
      }
      if (typeof responseData.message === "string") return responseData.message;
      if (typeof responseData.error === "string") return responseData.error;
    }
  }

  const status = err?.response?.status;
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 502 || status === 503) return "Server is temporarily unavailable.";
  if (err?.message === "Network Error") return "Network connection error.";
  return err?.message || "An unexpected error occurred.";
};

const handleResponse = (promise) =>
  promise
    .then((res) => ({ data: res.data, error: null }))
    .catch((err) => {
      const status = err?.response?.status;
      if (status !== 401) {
        console.error("API Error:", err?.response || err);
      }
      return {
        data: null,
        error: {
          status: status || 500,
          message: getReadableApiError(err),
          details: err?.response?.data?.errors || null,
        },
      };
    });

export const fetchDataWithHeaders = (path, config = {}) =>
  handleResponse(apiClient.get(path, config));

export const postDataWithHeaders = (path, payload, config = {}) =>
  handleResponse(apiClient.post(path, payload, config));

export const putDataWithHeaders = (path, payload, config = {}) =>
  handleResponse(apiClient.put(path, payload, config));

export const patchData = (path, payload, config = {}) =>
  handleResponse(apiClient.patch(path, payload, config));

export const deleteDataWithHeaders = (path, config = {}) =>
  handleResponse(apiClient.delete(path, config));

export default apiClient;
