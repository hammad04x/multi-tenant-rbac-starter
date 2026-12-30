import React, { useState, useEffect } from "react";
import { Shield } from "@/component/common/icons";
import { Badge, CommonTable } from "@/component/common";
import { getHotelRoles } from "@/lib/fetcher";
import { usePermission } from "@/hooks/usePermission";

export default function RolesPermissionsList({ searchQuery }) {
  const { canUpdate } = usePermission("roles");

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const params = {};
    if (searchQuery) params.search = searchQuery;
    getHotelRoles(params).then((res) => {
      if (!active) return;
      if (!res?.error && Array.isArray(res?.data?.data)) {
        setRoles(res.data.data);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [searchQuery]);

  const columns = [
    { key: "roleName", label: "Role Name" },
    { key: "description", label: "Description" },
    { key: "staffCount", label: "Assigned Staff", align: "center" },
    {
      key: "isSystem",
      label: "Type",
      render: (row) => (
        <Badge variant={row.isSystem ? "primary" : "info"}>
          {row.isSystem ? "Default" : "Custom"}
        </Badge>
      ),
    },
    {
      key: "action",
      label: "Action",
      type: "action",
      actions: (row) =>
        canUpdate
          ? [
              {
                label: "Edit Permissions",
                icon: <Shield size={14} />,
                href: `/admin/users/roles/${row.id}/edit`,
              },
            ]
          : [],
    },
  ];

  return (
    <div className="space-y-4">
      <CommonTable
        columns={columns}
        data={roles}
        loading={loading}
        hidePagination
        emptyState="No roles found."
      />
    </div>
  );
}
