import React, { useState, useEffect } from "react";
import { CheckCircle, Eye } from "@/component/common/icons";
import { Badge, CommonTable, DetailModal, ImagePreviewModal } from "@/component/common";
import { getHotelStaff, unblockHotelStaff } from "@/lib/fetcher";
import { toast } from "@/lib/toast";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "S";

export default function HotelStaffTab({ hotelId, searchQuery = "" }) {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [detailStaff, setDetailStaff] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    pageNo: 1,
    pageSize: 10,
    totalPages: 1,
  });

  useEffect(() => {
    if (!hotelId) return;
    let active = true;
    const params = {
      page: pagination.pageNo,
      limit: pagination.pageSize,
    };
    if (searchQuery) params.search = searchQuery;

    getHotelStaff(hotelId, params).then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        setStaff(res.data.data.items || []);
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
  }, [hotelId, pagination.pageNo, pagination.pageSize, searchQuery, refreshKey]);

  const handleUnblock = async (row) => {
    const res = await unblockHotelStaff(hotelId, row.id);
    if (res?.error) {
      toast.error({ title: "Unblock Failed", description: res.error.message });
      return;
    }
    toast.success({
      title: "Account Unblocked",
      description: `${row.name} can now log in again.`,
    });
    setRefreshKey((k) => k + 1);
  };

  const columns = [
    { key: "employeeCode", label: "Emp Code" },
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
              getInitials(row.name)
            )}
          </button>
          <span className="font-medium text-text-primary truncate">{row.name}</span>
        </div>
      ),
    },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "roleName", label: "Role" },
    { key: "department", label: "Department" },
    { key: "designation", label: "Designation" },
    { key: "shift", label: "Shift" },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Badge status={row.status} />
          {row.isLoginBlocked && <Badge label="Locked" variant="danger" />}
        </div>
      ),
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
            onClick: () => setDetailStaff(row),
          },
        ];
        if (row.isLoginBlocked) {
          list.push({
            label: "Unblock Account",
            icon: <CheckCircle size={14} />,
            onClick: () => handleUnblock(row),
          });
        }
        return list;
      },
    },
  ];

  return (
    <>
      <CommonTable
        columns={columns}
        data={staff}
        loading={loading}
        pagination={pagination}
        onPageChange={(pageNo) => setPagination((p) => ({ ...p, pageNo }))}
        onPageSizeChange={(pageSize) => setPagination((p) => ({ ...p, pageSize, pageNo: 1 }))}
        emptyState="No staff members found for this hotel."
      />

      <DetailModal
        isOpen={Boolean(detailStaff)}
        onClose={() => setDetailStaff(null)}
        title={detailStaff?.name || "Staff Details"}
        subtitle={detailStaff?.roleName || ""}
        avatarUrl={detailStaff?.avatarUrl || null}
        status={detailStaff?.status}
        fields={
          detailStaff
            ? [
                { label: "Employee Code", value: detailStaff.employeeCode },
                { label: "Email", value: detailStaff.email },
                { label: "Mobile", value: detailStaff.phone },
                { label: "Role", value: detailStaff.roleName },
                { label: "Department", value: detailStaff.department },
                { label: "Designation", value: detailStaff.designation },
                { label: "Shift", value: detailStaff.shift },
                {
                  label: "Base Salary",
                  value:
                    detailStaff.baseSalary !== null && detailStaff.baseSalary !== undefined
                      ? `₹${Number(detailStaff.baseSalary).toLocaleString("en-IN")}`
                      : "-",
                },
              ]
            : []
        }
      />

      <ImagePreviewModal
        isOpen={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        src={previewImage?.src}
        alt={previewImage?.title}
        title={previewImage?.title}
        subtitle={previewImage?.subtitle}
      />
    </>
  );
}
