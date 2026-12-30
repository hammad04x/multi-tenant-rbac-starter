import Link from "next/link";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import {
  Building2,
  CheckCircle,
  XCircle,
  Users,
  Search,
  Eye,
  MapPin,
} from "@/component/common/icons";
import {
  Card,
  CommonTable,
  ImagePreviewModal,
  Input,
  KpiCard,
  SectionHeading,
} from "@/component/common";
import { getAllHotels, getHotelsKpis, toggleHotelStatus } from "@/lib/fetcher";
import { toast } from "@/lib/toast";

export default function HotelsList() {
  const router = useRouter();
  const [kpis, setKpis] = useState({
    totalHotels: 0,
    activeHotels: 0,
    inactiveHotels: 0,
    totalStaff: 0,
  });

  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    pageNo: 1,
    pageSize: 10,
    totalPages: 1,
  });

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [previewImage, setPreviewImage] = useState(null);

  // 500ms search debouncer
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPagination((prev) => ({ ...prev, pageNo: 1 }));
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    getHotelsKpis().then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        setKpis(res.data.data);
      }
    });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    let active = true;
    const params = {
      page: pagination.pageNo,
      limit: pagination.pageSize,
    };
    if (debouncedSearch) params.search = debouncedSearch;
    if (statusFilter) params.status = statusFilter;

    getAllHotels(params).then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        setHotels(res.data.data.items || []);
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
  }, [pagination.pageNo, pagination.pageSize, debouncedSearch, statusFilter, refreshKey]);

  const handleToggleStatus = async (row) => {
    const res = await toggleHotelStatus(row.id);
    if (res?.error) {
      toast.error({ title: "Update Failed", description: res.error.message });
      return;
    }
    toast.success({
      title: "Status Updated",
      description: `${row.name} is now ${res.data.data.status}`,
    });
    setRefreshKey((k) => k + 1);
  };

  const columns = [
    {
      key: "name",
      label: "Hotel Name",
      render: (row) => (
        <Link
          href={`/admin/hotels/${row.id}`}
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-2.5 min-w-0 group"
        >
          <button
            type="button"
            onClick={(e) => {
              if (!row.logoUrl) return;
              e.preventDefault();
              e.stopPropagation();
              setPreviewImage({
                src: row.logoUrl,
                title: row.name,
                subtitle: [row.city, row.state].filter(Boolean).join(", "),
              });
            }}
            disabled={!row.logoUrl}
            title={row.logoUrl ? "Click to preview logo" : undefined}
            className={`w-8 h-8 rounded-md bg-brand-primary-subdued text-brand-primary text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden border border-border-subtle ${
              row.logoUrl ? "cursor-pointer hover:opacity-85 transition-opacity" : "cursor-default"
            }`}
          >
            {row.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={row.logoUrl}
                alt={row.name}
                className="w-full h-full object-cover"
              />
            ) : (
              (row.name || "H")
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() || "")
                .join("")
            )}
          </button>
          <span className="text-brand-accent group-hover:underline font-medium truncate">
            {row.name}
          </span>
        </Link>
      ),
    },
    {
      key: "city",
      label: "Location",
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-text-secondary">
          <MapPin size={13} className="text-text-muted shrink-0" />
          {row.city}, {row.state} ({row.pincode})
        </span>
      ),
    },
    { key: "phone", label: "Phone" },
    { key: "staffCount", label: "Staff", align: "center" },
    { key: "status", label: "Status", type: "status" },
    {
      key: "action",
      label: "Action",
      type: "action",
      actions: (row) => [
        {
          label: "View Details",
          icon: <Eye size={14} />,
          onClick: () => router.push(`/admin/hotels/${row.id}`),
        },
        {
          label: row.status === "Active" ? "Deactivate" : "Activate",
          icon: row.status === "Active" ? <XCircle size={14} /> : <CheckCircle size={14} />,
          danger: row.status === "Active",
          onClick: () => handleToggleStatus(row),
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 w-full min-w-0">
      <SectionHeading
        title="Hotels & Properties"
        description="View registered hotels, locations, staff counts, and activation status."
      />

      {/* Separate KPI API Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Hotels" value={kpis.totalHotels} icon={Building2} tone="primary" />
        <KpiCard title="Active Hotels" value={kpis.activeHotels} icon={CheckCircle} tone="success" />
        <KpiCard title="Inactive Hotels" value={kpis.inactiveHotels} icon={XCircle} tone="danger" />
        <KpiCard title="Total Hotel Staff" value={kpis.totalStaff} icon={Users} tone="info" />
      </div>

      {/* Search (500ms debounce) & Status Filter */}
      <Card padding="sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search by hotel name, city, state, or pincode..."
              startIcon={<Search size={15} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-48">
            <Input
              type="select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination((prev) => ({ ...prev, pageNo: 1 }));
              }}
              options={[
                { value: "", label: "All Status" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Server-side Paginated Table */}
      <CommonTable
        columns={columns}
        data={hotels}
        loading={loading}
        pagination={pagination}
        onPageChange={(pageNo) => setPagination((prev) => ({ ...prev, pageNo }))}
        onPageSizeChange={(pageSize) => setPagination((prev) => ({ ...prev, pageSize, pageNo: 1 }))}
        emptyState="No hotels found matching your filters."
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
