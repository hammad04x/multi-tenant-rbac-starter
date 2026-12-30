import React, { useState } from "react";
import {
  Globe,
  LogOut,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
} from "@/component/common/icons";
import { Badge, Button, Card } from "@/component/common";
import { revokeStaffSessions } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "@/lib/toast";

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

export default function EmployeeSessionsTab({ employee, onRefresh }) {
  const { admin } = useAuth();
  const { canUpdate } = usePermission("users");
  const [revoking, setRevoking] = useState(false);

  if (!employee) return null;

  const sessions = employee.sessions || [];
  const isSelf = employee.id === admin?.id;

  const handleForceLogout = async () => {
    setRevoking(true);
    try {
      const res = await revokeStaffSessions(employee.id);
      if (res?.error) {
        toast.error({ title: "Failed", description: res.error.message });
        return;
      }
      const count = res?.data?.data?.revokedCount ?? 0;
      toast.success({
        title: "Sessions Revoked",
        description:
          count > 0
            ? `Signed out ${count} active session(s) for ${employee.name}.`
            : `${employee.name} has no active sessions.`,
      });
      await onRefresh?.();
    } finally {
      setRevoking(false);
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <ShieldCheck size={16} className="text-brand-primary" />
            Active Sessions ({sessions.length})
            <Badge
              label={employee.isLoggedIn ? "Currently Logged In" : "Offline"}
              variant={employee.isLoggedIn ? "success" : "neutral"}
            />
          </h3>
          <p className="text-xs text-text-muted">
            Devices currently signed in to {employee.name}&apos;s account.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            text="Refresh"
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw size={14} />}
            onClick={() => onRefresh?.()}
          />
          {canUpdate && !isSelf && (
            <Button
              type="button"
              text="Force Logout All"
              variant="danger"
              size="sm"
              leftIcon={<LogOut size={14} />}
              isLoading={revoking}
              disabled={sessions.length === 0}
              onClick={handleForceLogout}
            />
          )}
        </div>
      </div>

      {sessions.length === 0 ? (
        <p className="py-10 text-center text-xs text-text-muted">
          This employee is currently offline (no active sessions).
        </p>
      ) : (
        <div className="divide-y divide-border-subtle">
          {sessions.map((session) => {
            const DeviceIcon = getDeviceIcon(session.device);
            return (
              <div
                key={session.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-md bg-brand-primary-subdued text-brand-primary flex items-center justify-center shrink-0">
                    <DeviceIcon size={18} />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-text-primary">
                        {session.browser || "Unknown Browser"} on {session.os || "Unknown OS"}
                      </p>
                      <Badge label="Logged In" variant="success" />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                      <span>Device: {session.device || "Desktop"}</span>
                      <span>IP: {session.ipAddress || "—"}</span>
                      <span>Last active: {formatDateTime(session.lastActiveAt)}</span>
                      <span>Signed in: {formatDateTime(session.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
