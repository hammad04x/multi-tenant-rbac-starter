import {
  fetchDataWithHeaders,
  postDataWithHeaders,
  putDataWithHeaders,
  patchData,
  deleteDataWithHeaders,
} from "./apiClient";

// Super Admin Auth
export const signupSuperAdmin = (payload) => postDataWithHeaders("auth/signup", payload);
export const loginSuperAdmin = (payload) => postDataWithHeaders("auth/login", payload);
export const getSuperAdminMe = () => fetchDataWithHeaders("auth/me");
export const getSuperAdminProfile = () => fetchDataWithHeaders("auth/me");
export const logoutSuperAdmin = () => postDataWithHeaders("auth/logout", {});

// Dashboard Overview
export const getDashboardOverview = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `dashboard/overview?${query}` : "dashboard/overview");
};

// Hotels & Properties
export const getHotelsKpis = () => fetchDataWithHeaders("hotels/kpis");
export const getAllHotels = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `hotels?${query}` : "hotels");
};
export const getHotelById = (id) => fetchDataWithHeaders(`hotels/${id}`);
export const getHotelStaff = (id, params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `hotels/${id}/staff?${query}` : `hotels/${id}/staff`);
};
export const unblockHotelStaff = (hotelId, staffId) =>
  patchData(`hotels/${hotelId}/staff/${staffId}/unblock`, {});
export const toggleHotelStatus = (id) => patchData(`hotels/${id}/status`, {});

// Bookings
export const getAllBookings = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `bookings?${query}` : "bookings");
};

// Vendors / Partners
export const getAllVendors = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `vendors?${query}` : "vendors");
};
export const approveVendorKyc = (id, payload) =>
  putDataWithHeaders(`vendors/${id}/kyc`, payload);

// Notifications
export const getAdminNotifications = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return fetchDataWithHeaders(query ? `notifications?${query}` : "notifications");
};
export const markNotificationRead = (id) =>
  patchData(`notifications/${id}/read`);

// Delete helper
export const deleteResource = (path) => deleteDataWithHeaders(path);
