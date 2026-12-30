import React, { createContext, useContext, useState } from "react";

const SidebarBadgeContext = createContext(null);

export const SidebarBadgeProvider = ({ children }) => {
  const [badges, setBadges] = useState({
    "/admin/bookings": 4,
    "/admin/vendors/kyc": 2,
    "/admin/notifications": 3,
  });

  const resetBadge = (path) => {
    setBadges((prev) => ({ ...prev, [path]: 0 }));
  };

  const updateBadge = (path, count) => {
    setBadges((prev) => ({ ...prev, [path]: count }));
  };

  return (
    <SidebarBadgeContext.Provider value={{ badges, resetBadge, updateBadge }}>
      {children}
    </SidebarBadgeContext.Provider>
  );
};

export const useSidebarBadges = () => {
  const context = useContext(SidebarBadgeContext);
  if (!context) {
    return { badges: {}, resetBadge: () => {}, updateBadge: () => {} };
  }
  return context;
};
