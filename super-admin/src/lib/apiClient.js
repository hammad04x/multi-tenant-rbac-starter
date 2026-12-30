import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1/",
  timeout: 120000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getHardwareSignature = () => {
  if (typeof window === "undefined") return "server";
  try {
    const screenStr = `${window.screen?.width || 0}x${window.screen?.height || 0}x${window.screen?.colorDepth || 0}`;
    const cores = navigator.hardwareConcurrency || 0;
    const memory = navigator.deviceMemory || 0;
    const platform = navigator.platform || "";

    const raw = `${screenStr}|${cores}|${memory}|${platform}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      const char = raw.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return Math.abs(hash).toString(36);
  } catch {
    return "hw0";
  }
};

export const getOrCreateDeviceId = () => {
  if (typeof window === "undefined") return null;
  let id = localStorage.getItem("super_admin_device_id");
  if (!id) {
    id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `dev_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    localStorage.setItem("super_admin_device_id", id);
  }
  const hwSig = getHardwareSignature();
  return `${id}_hw_${hwSig}`;
};

apiClient.interceptors.request.use(
  (config) => {
    const deviceId = getOrCreateDeviceId();
    if (deviceId) {
      config.headers = config.headers || {};
      config.headers["x-device-id"] = deviceId;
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
      const isAuthCheck = url.includes("auth/profile") || url.includes("auth/login");
      const publicRoutes = ["/", "/login", "/forgot-password", "/404"];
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
  if (status === 413) return "File size is too large for the server to process.";
  if (status === 415) return "Unsupported file format.";
  if (status === 504) return "Gateway timed out. Please try again.";
  if (status === 502 || status === 503) return "Server is temporarily unavailable.";

  if (err?.code === "ECONNABORTED" || err?.message?.toLowerCase().includes("timeout")) {
    return "Request timed out. Please try again.";
  }
  if (err?.message === "Network Error" || (!err?.response && typeof navigator !== "undefined" && !navigator.onLine)) {
    return "Network connection error. Please check your internet connection.";
  }
  if (err?.message && typeof err.message === "string" && !err.message.includes("status code") && err.message !== "Error") {
    return err.message;
  }

  return "An unexpected error occurred. Please try again.";
};

const handleResponse = (promise) =>
  promise
    .then((res) => ({ data: res.data, error: null }))
    .catch((err) => {
      const status = err?.response?.status;
      if (status !== 401) {
        console.error("API Error:", err?.response || err);
      }
      const errorMessage = getReadableApiError(err);
      const responseData = err.response?.data;

      return {
        data: null,
        error: {
          status: status || (err.code === "ECONNABORTED" ? 408 : 500),
          message: errorMessage,
          details: responseData?.errors || null,
        },
      };
    });

export const fetchData = (path, config = {}) => handleResponse(apiClient.get(path, config));

export const fetchDataWithHeaders = (path, config = {}) =>
  handleResponse(apiClient.get(path, config));

export const postData = (path, payload, config = {}) =>
  handleResponse(apiClient.post(path, payload, config));

export const postDataWithHeaders = (path, payload, config = {}) => {
  const authConfig = { ...config };
  if (payload instanceof FormData) {
    authConfig.headers = {
      ...authConfig.headers,
      "Content-Type": "multipart/form-data",
    };
  }
  return handleResponse(apiClient.post(path, payload, authConfig));
};

export const putData = (path, payload, config = {}) =>
  handleResponse(apiClient.put(path, payload, config));

export const putDataWithHeaders = (path, payload, config = {}) => {
  const authConfig = { ...config };
  if (payload instanceof FormData) {
    authConfig.headers = {
      ...authConfig.headers,
      "Content-Type": "multipart/form-data",
    };
  }
  return handleResponse(apiClient.put(path, payload, authConfig));
};

export const patchData = (path, payload, config = {}) => {
  const authConfig = { ...config };
  if (payload instanceof FormData) {
    authConfig.headers = {
      ...authConfig.headers,
      "Content-Type": "multipart/form-data",
    };
  }
  return handleResponse(apiClient.patch(path, payload, authConfig));
};

export const fetchDataWithParams = (path, params = {}, config = {}) =>
  handleResponse(apiClient.get(path, { params, ...config }));

export const deleteData = (path, config = {}) =>
  handleResponse(apiClient.delete(path, config));

export const deleteDataWithHeaders = (path, config = {}) =>
  handleResponse(apiClient.delete(path, config));

export default apiClient;
