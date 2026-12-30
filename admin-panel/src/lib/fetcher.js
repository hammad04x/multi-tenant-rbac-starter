import {
  fetchDataWithHeaders,
  postDataWithHeaders,
  putDataWithHeaders,
  patchData,
  deleteDataWithHeaders,
} from "./apiClient";

// Hotel Admin Auth
export const checkHotelSlug = (slug) =>
  fetchDataWithHeaders(`hotel-admin/auth/check-slug?slug=${encodeURIComponent(slug)}`);
export const signupHotelAdmin = (payload) => postDataWithHeaders("hotel-admin/auth/signup", payload);
export const loginHotelAdmin = (payload) => postDataWithHeaders("hotel-admin/auth/login", payload);
export const forgotHotelPassword = (payload) =>
  postDataWithHeaders("hotel-admin/auth/forgot-password", payload);
export const verifyResetOtp = (payload) =>
  postDataWithHeaders("hotel-admin/auth/verify-reset-otp", payload);
export const resetHotelPassword = (payload) =>
  postDataWithHeaders("hotel-admin/auth/reset-password", payload);
export const getHotelAdminMe = () => fetchDataWithHeaders("hotel-admin/auth/me");
export const updateHotelProfile = (payload) =>
  putDataWithHeaders("hotel-admin/auth/profile", payload);
export const uploadHotelAvatar = (formData) =>
  postDataWithHeaders("hotel-admin/auth/profile/avatar", formData);
export const sendCurrentContactOtp = (payload) =>
  postDataWithHeaders("hotel-admin/auth/profile/contact/send-current-otp", payload);
export const verifyCurrentContactOtp = (payload) =>
  postDataWithHeaders("hotel-admin/auth/profile/contact/verify-current-otp", payload);
export const sendNewContactOtp = (payload) =>
  postDataWithHeaders("hotel-admin/auth/profile/contact/send-new-otp", payload);
export const verifyNewContactOtp = (payload) =>
  postDataWithHeaders("hotel-admin/auth/profile/contact/verify-new-otp", payload);
export const sendPasswordChangeOtp = (payload) =>
  postDataWithHeaders("hotel-admin/auth/profile/password-otp", payload);
export const verifyPasswordChangeOtp = (payload) =>
  postDataWithHeaders("hotel-admin/auth/profile/verify-password-otp", payload);
export const changeHotelPassword = (payload) =>
  putDataWithHeaders("hotel-admin/auth/profile/change-password", payload);
export const getMySessions = () => fetchDataWithHeaders("hotel-admin/auth/sessions");
export const revokeMySession = (sessionId) =>
  deleteDataWithHeaders(`hotel-admin/auth/sessions/${sessionId}`);
export const revokeOtherMySessions = () =>
  postDataWithHeaders("hotel-admin/auth/sessions/revoke-others", {});
export const getMyLoginHistory = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(
    query ? `hotel-admin/auth/login-history?${query}` : "hotel-admin/auth/login-history"
  );
};
export const logoutHotelAdmin = () => postDataWithHeaders("hotel-admin/auth/logout", {});

// Dashboard
export const getDashboardOverview = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(
    query ? `hotel-admin/dashboard/overview?${query}` : "hotel-admin/dashboard/overview"
  );
};

// Hotel Staff / Users
export const getHotelUsers = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `hotel-admin/users?${query}` : "hotel-admin/users");
};
export const createHotelUser = (payload) => postDataWithHeaders("hotel-admin/users", payload);
export const updateHotelUser = (id, payload) => putDataWithHeaders(`hotel-admin/users/${id}`, payload);
export const uploadStaffAvatar = (id, formData) =>
  postDataWithHeaders(`hotel-admin/users/${id}/avatar`, formData);
export const unblockHotelUser = (id) => patchData(`hotel-admin/users/${id}/unblock`, {});
export const deleteHotelUser = (id) => deleteDataWithHeaders(`hotel-admin/users/${id}`);

// Roles & Permissions
export const getHotelRoles = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `hotel-admin/roles?${query}` : "hotel-admin/roles");
};
export const getHotelRoleById = (roleId) => fetchDataWithHeaders(`hotel-admin/roles/${roleId}`);
export const getHotelModules = () => fetchDataWithHeaders("hotel-admin/roles/modules");
export const createHotelRole = (payload) => postDataWithHeaders("hotel-admin/roles", payload);
export const updateRolePermissions = (roleId, permissions) =>
  putDataWithHeaders(`hotel-admin/roles/${roleId}/permissions`, { permissions });

// Hotel Settings
export const getHotelSettings = () => fetchDataWithHeaders("hotel-admin/settings");
export const uploadHotelLogo = (formData) =>
  postDataWithHeaders("hotel-admin/settings/logo", formData);
export const sendHotelSettingsOtp = (payload) =>
  postDataWithHeaders("hotel-admin/settings/send-otp", payload);
export const sendHotelContactCurrentOtp = (payload) =>
  postDataWithHeaders("hotel-admin/settings/contact/send-current-otp", payload);
export const verifyHotelContactCurrentOtp = (payload) =>
  postDataWithHeaders("hotel-admin/settings/contact/verify-current-otp", payload);
export const sendHotelContactNewOtp = (payload) =>
  postDataWithHeaders("hotel-admin/settings/contact/send-new-otp", payload);
export const verifyHotelContactNewOtp = (payload) =>
  postDataWithHeaders("hotel-admin/settings/contact/verify-new-otp", payload);
export const updateHotelSettings = (payload) => putDataWithHeaders("hotel-admin/settings", payload);

// Hotel Staff Sessions & Login History (Admin)
export const getHotelUserById = (staffId) => fetchDataWithHeaders(`hotel-admin/users/${staffId}`);
export const getStaffLoginHistory = (staffId, params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(
    query
      ? `hotel-admin/users/${staffId}/login-history?${query}`
      : `hotel-admin/users/${staffId}/login-history`
  );
};
export const getHotelLoginHistory = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(
    query ? `hotel-admin/users/login-history?${query}` : "hotel-admin/users/login-history"
  );
};
export const getStaffSessions = (staffId) =>
  fetchDataWithHeaders(`hotel-admin/users/${staffId}/sessions`);
export const revokeStaffSessions = (staffId) =>
  postDataWithHeaders(`hotel-admin/users/${staffId}/revoke-sessions`, {});
