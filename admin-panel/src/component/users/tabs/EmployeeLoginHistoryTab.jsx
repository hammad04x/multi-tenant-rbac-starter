import React, { useEffect, useState } from "react";
import { Globe, Monitor, Smartphone, Tablet } from "@/component/common/icons";
import { Badge, Button, Card, DashboardSkeleton, Input } from "@/component/common";
import { getStaffLoginHistory } from "@/lib/fetcher";
import { toast } from "@/lib/toast";

const PAGE_SIZE = 10;

const formatDateTime = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getDeviceIcon = (device = "") => {
  const lower = device.toLowerCase();
  if (lower.includes("mobile")) return Smartphone;
  if (lower.includes("tablet")) return Tablet;
  if (lower.includes("api")) return Globe;
  return Monitor;
};

export default function EmployeeLoginHistoryTab({ staffId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [pagination, setPagination] = useState({
    totalItems: 0,
    pageNo: 1,
    pageSize: PAGE_SIZE,
    totalPages: 1,
    hasMore: false,
  });

  useEffect(() => {
    if (!staffId) return;
    let active = true;
    const params = { page: 1, limit: PAGE_SIZE };
    if (statusFilter) params.status = statusFilter;

    getStaffLoginHistory(staffId, params).then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        setItems(res.data.data.items || []);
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
  }, [staffId, statusFilter]);

  const handleShowMore = async () => {
    if (loadingMore || !pagination.hasMore) return;
    const nextPage = pagination.pageNo + 1;
    setLoadingMore(true);
    try {
      const params = { page: nextPage, limit: PAGE_SIZE };
      if (statusFilter) params.status = statusFilter;
      const res = await getStaffLoginHistory(staffId, params);
      if (!res?.error && res?.data?.data) {
        const nextItems = res.data.data.items || [];
        setItems((prev) => [...prev, ...nextItems]);
        if (res.data.data.pagination) {
          setPagination(res.data.data.pagination);
        }
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
    } finally {
      setLoadingMore(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <Card className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">
            Login History ({pagination.totalItems})
          </h3>
          <p className="text-xs text-text-muted">
            Showing latest {items.length} of {pagination.totalItems} login attempt(s).
          </p>
        </div>

        <div className="w-full sm:w-44 shrink-0">
          <Input
            type="select"
            value={statusFilter}
            onChange={(e) => {
              setLoading(true);
              setStatusFilter(e.target.value);
            }}
            options={[
              { value: "", label: "All Attempts" },
              { value: "SUCCESS", label: "Success Only" },
              { value: "FAILED", label: "Failed Only" },
            ]}
          />
        </div>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-xs text-text-muted">
          No login attempts recorded for this employee.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Device & Browser</th>
                <th className="py-2.5 pr-4">IP Address</th>
                <th className="py-2.5 pr-4">Login ID</th>
                <th className="py-2.5 pr-4">Details</th>
                <th className="py-2.5">Time (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle text-xs">
              {items.map((row) => {
                const DeviceIcon = getDeviceIcon(row.device);
                return (
                  <tr key={row.id} className="hover:bg-surface-subtle/60 transition-colors">
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <Badge
                        label={row.status === "SUCCESS" ? "Success" : "Failed"}
                        variant={row.status === "SUCCESS" ? "success" : "danger"}
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2 min-w-0">
                        <DeviceIcon size={15} className="text-text-muted shrink-0" />
                        <div className="min-w-0">
                          <p className="font-medium text-text-primary truncate">
                            {row.browser || "Unknown"} • {row.os || "Unknown"}
                          </p>
                          <p className="text-[11px] text-text-muted truncate">
                            {row.device || "Desktop"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-text-secondary">
                      {row.ipAddress || "—"}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-text-secondary">
                      {row.identifier}
                    </td>
                    <td className="py-3 pr-4">
                      {row.failureReason ? (
                        <span className="text-status-danger">{row.failureReason}</span>
                      ) : (
                        <span className="text-text-muted">Signed in</span>
                      )}
                    </td>
                    <td className="py-3 whitespace-nowrap text-text-secondary">
                      {formatDateTime(row.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.hasMore && (
        <div className="pt-3 border-t border-border-subtle flex items-center justify-center">
          <Button
            type="button"
            text={`Show More (${pagination.totalItems - items.length} remaining)`}
            variant="outline"
            size="sm"
            isLoading={loadingMore}
            onClick={handleShowMore}
          />
        </div>
      )}
    </Card>
  );
}
