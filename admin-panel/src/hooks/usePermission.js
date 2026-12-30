import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";

export const usePermission = (moduleKey) => {
  const { admin } = useAuth();

  return useMemo(() => {
    if (!admin) {
      return { canRead: false, canCreate: false, canUpdate: false, canDelete: false };
    }

    // Hotel Admin role has full access
    if (admin.role?.roleCode === "hotel_admin") {
      return { canRead: true, canCreate: true, canUpdate: true, canDelete: true };
    }

    const perm = (admin.permissions || []).find((p) => p.moduleKey === moduleKey);
    return {
      canRead: Boolean(perm?.canRead),
      canCreate: Boolean(perm?.canCreate),
      canUpdate: Boolean(perm?.canUpdate),
      canDelete: Boolean(perm?.canDelete),
    };
  }, [admin, moduleKey]);
};
