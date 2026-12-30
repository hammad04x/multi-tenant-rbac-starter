import React, { useState, useEffect } from "react";
import { CheckCircle, Edit, Eye, Trash2 } from "@/component/common/icons";
import { CommonTable, DeleteModal, DetailModal, Badge, ImagePreviewModal } from "@/component/common";
import { deleteHotelUser, getHotelUsers, unblockHotelUser, updateHotelUser } from "@/lib/fetcher";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "@/lib/toast";
import StaffUserModal from "../modals/StaffUserModal";

export default function UsersTab({
  searchQuery,
  roleFilter,
  roles = [],
  addUserOpen = false,
  onCloseAddUser,
  onEnsureRoles,
}) {
  const { canUpdate, canDelete } = usePermission("users");

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    pageNo: 1,
    pageSize: 10,
    totalPages: 1,
  });

  // Edit & Detail Modals (Create is triggered from UsersTabs via addUserOpen)
  const [editingUser, setEditingUser] = useState(null);
  const [detailUser, setDetailUser] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  // Delete & Status Toggle
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const params = {
      page: pagination.pageNo,
      limit: pagination.pageSize,
    };
    if (searchQuery) params.search = searchQuery;
    if (roleFilter) params.roleId = roleFilter;

    getHotelUsers(params).then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        setUsers(res.data.data.items || []);
        if (res.data.data.pagination) {
          setPagination(res.data.data.pagination);
        }
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [pagination.pageNo, pagination.pageSize, searchQuery, roleFilter, refreshKey]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteHotelUser(deleteTarget.id);
      if (res?.error) {
        toast.error({ title: "Delete Failed", description: res.error.message });
        return;
      }
      toast.success({ title: "Staff Removed", description: `${deleteTarget.name} was deleted.` });
      setIsDeleteOpen(false);
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleStatus = async (row) => {
    setTogglingId(row.id);
    try {
      const nextActive = !row.isActive;
      const res = await updateHotelUser(row.id, { isActive: nextActive });
      if (res?.error) {
        toast.error({ title: "Update Failed", description: res.error.message });
        return;
      }
      toast.success({
        title: "Status Updated",
        description: `${row.name} is now ${nextActive ? "Active" : "Inactive"}.`,
      });
      setRefreshKey((k) => k + 1);
    } finally {
      setTogglingId(null);
    }
  };

  const handleUnblock = async (row) => {
    const res = await unblockHotelUser(row.id);
    if (res?.error) {
      toast.error({ title: "Unblock Failed", description: res.error.message });
      return;
    }
    toast.success({ title: "Account Unblocked", description: `${row.name} can now log in again.` });
    setRefreshKey((k) => k + 1);
  };

  const columns = [
    {
      key: "employeeCode",
      label: "Emp Code",
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setDetailUser(row);
          }}
          className="text-brand-accent hover:underline font-medium cursor-pointer"
        >
          {row.employeeCode || "-"}
        </button>
      ),
    },
    {
      key: "name",
      label: "Name",
      render: (row) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              if (!row.avatarUrl) return;
              e.stopPropagation();
              setPreviewImage({
                src: row.avatarUrl,
                title: row.name,
                subtitle: row.roleName || row.employeeCode || "",
              });
            }}
            disabled={!row.avatarUrl}
            title={row.avatarUrl ? "Click to preview photo" : undefined}
            className={`w-8 h-8 rounded-md bg-brand-primary-subdued text-brand-primary text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden border border-border-subtle ${
              row.avatarUrl ? "cursor-pointer hover:opacity-85 transition-opacity" : "cursor-default"
            }`}
          >
            {row.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={row.avatarUrl}
                alt={row.name}
                className="w-full h-full object-cover"
              />
            ) : (
              (row.name || "S")
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() || "")
                .join("")
            )}
          </button>
          <span className="font-medium text-text-primary truncate">{row.name}</span>
        </div>
      ),
    },
    { key: "email", label: "Email" },
    { key: "roleName", label: "Role" },
    { key: "department", label: "Department" },
    { key: "shift", label: "Shift" },
    {
      key: "status",
      label: "Status",
      render: (row) => {
        if (canUpdate && row.isLoginBlocked) {
          list.push({
            label: "Unblock Account",
            icon: <CheckCircle size={14} />,
            onClick: () => handleUnblock(row),
          });
        }
        const isHotelAdmin =
          row.roleCode === "hotel_admin" || row.roleName === "Hotel Admin";
        if (isHotelAdmin || !canUpdate) {
          return (
            <div className="flex items-center gap-1.5">
              <Badge status={row.status} />
              {row.isLoginBlocked && <Badge label="Locked" variant="danger" />}
            </div>
          );
        }

        const isBusy = togglingId === row.id;
        return (
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={Boolean(row.isActive)}
              aria-label={`Toggle status for ${row.name}`}
              disabled={isBusy}
              onClick={(e) => {
                e.stopPropagation();
                handleToggleStatus(row);
              }}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-md p-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary/30 ${
                row.isActive ? "bg-brand-primary" : "bg-border-default"
              } ${isBusy ? "opacity-50 cursor-wait" : "cursor-pointer"}`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-sm bg-surface-elevated shadow-xs transition-transform ${
                  row.isActive ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
            {row.isLoginBlocked && <Badge label="Locked" variant="danger" />}
          </div>
        );
      },
    },
    {
      key: "action",
      label: "Action",
      type: "action",
      actions: (row) => {
        const list = [
          {
            label: "View Details",
            icon: <Eye size={14} />,
            onClick: () => setDetailUser(row),
          },
        ];
        if (canUpdate) {
          list.push({
            label: "Edit",
            icon: <Edit size={14} />,
            onClick: () => {
              onEnsureRoles?.();
              setEditingUser(row);
            },
          });
        }
        if (canUpdate && row.isLoginBlocked) {
          list.push({
            label: "Unblock Account",
            icon: <CheckCircle size={14} />,
            onClick: () => handleUnblock(row),
          });
        }
        const isHotelAdmin =
          row.roleCode === "hotel_admin" || row.roleName === "Hotel Admin";
        if (canDelete && !isHotelAdmin) {
          list.push({
            label: "Delete",
            icon: <Trash2 size={14} />,
            danger: true,
            onClick: () => {
              setDeleteTarget(row);
              setIsDeleteOpen(true);
            },
          });
        }
        return list;
      },
    },
  ];

  return (
    <div className="space-y-4">
      <CommonTable
        columns={columns}
        data={users}
        loading={loading}
        pagination={pagination}
        onPageChange={(pageNo) => setPagination((p) => ({ ...p, pageNo }))}
        onPageSizeChange={(pageSize) => setPagination((p) => ({ ...p, pageSize, pageNo: 1 }))}
        emptyState="No staff users found."
      />

      <StaffUserModal
        isOpen={Boolean(editingUser) || addUserOpen}
        editingUser={editingUser}
        roles={roles}
        onClose={() => {
          setEditingUser(null);
          onCloseAddUser?.();
        }}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />

      <DetailModal
        isOpen={Boolean(detailUser)}
        onClose={() => setDetailUser(null)}
        title={detailUser?.name || "Staff Details"}
        subtitle={detailUser?.roleName || ""}
        avatarUrl={detailUser?.avatarUrl || null}
        status={detailUser?.status}
        fields={
          detailUser
            ? [
                { label: "Employee Code", value: detailUser.employeeCode },
                { label: "Email", value: detailUser.email },
                { label: "Mobile", value: detailUser.phone },
                { label: "Role", value: detailUser.roleName },
                { label: "Department", value: detailUser.department },
                { label: "Designation", value: detailUser.designation },
                { label: "Shift", value: detailUser.shift },
                {
                  label: "Base Salary",
                  value:
                    detailUser.baseSalary !== null && detailUser.baseSalary !== undefined
                      ? `₹${Number(detailUser.baseSalary).toLocaleString("en-IN")}`
                      : "-",
                },
              ]
            : []
        }
      />

      <DeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Staff User"
        description="This will deactivate and remove the staff member from this hotel."
        confirmText={deleteTarget?.email || ""}
        isLoading={deleting}
        onConfirm={handleDelete}
      />

      <ImagePreviewModal
        isOpen={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        src={previewImage?.src}
        alt={previewImage?.title}
        title={previewImage?.title}
        subtitle={previewImage?.subtitle}
      />
    </div>
  );
}
