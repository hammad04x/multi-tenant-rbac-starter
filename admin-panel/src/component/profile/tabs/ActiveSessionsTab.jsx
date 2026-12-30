import React, { useEffect, useState, useCallback } from "react";
import {
  Clock,
  Globe,
  LogOut,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Tablet,
} from "@/component/common/icons";
import { Badge, Button, Card, DashboardSkeleton } from "@/component/common";
import { getMySessions, revokeMySession, revokeOtherMySessions } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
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

export default function ActiveSessionsTab() {
  const { logout } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [revokingOthers, setRevokingOthers] = useState(false);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMySessions();
      if (!res?.error && Array.isArray(res?.data?.data)) {
        setSessions(res.data.data);
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getMySessions().then((res) => {
      if (!active) return;
      if (!res?.error && Array.isArray(res?.data?.data)) {
        setSessions(res.data.data);
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRevokeOne = async (session) => {
    setBusyId(session.id);
    try {
      const res = await revokeMySession(session.id);
      if (res?.error) {
        toast.error({ title: "Failed", description: res.error.message });
        return;
      }
      toast.success({
        title: "Session Logged Out",
        description: session.isCurrent
          ? "Your current session was ended."
          : "Device session has been logged out.",
      });
      if (session.isCurrent) {
        await logout();
        return;
      }
      setSessions((prev) => prev.filter((s) => s.id !== session.id));
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeOthers = async () => {
    setRevokingOthers(true);
    try {
      const res = await revokeOtherMySessions();
      if (res?.error) {
        toast.error({ title: "Failed", description: res.error.message });
        return;
      }
      const count = res?.data?.data?.revokedCount ?? 0;
      toast.success({
        title: "Other Sessions Logged Out",
        description:
          count > 0
            ? `${count} other active session(s) have been signed out.`
            : "No other active sessions were found.",
      });
      setSessions((prev) => prev.filter((s) => s.isCurrent));
    } finally {
      setRevokingOthers(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <Card className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-subtle">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <ShieldCheck size={16} className="text-brand-primary" />
            Active Devices & Sessions ({sessions.length})
            <Badge
              label={sessions.length > 0 ? "Currently Logged In" : "Offline"}
              variant={sessions.length > 0 ? "success" : "neutral"}
            />
          </h3>
          <p className="text-xs text-text-muted">
            Manage devices currently signed in to your account. Logging out a device immediately invalidates its token.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            text="Refresh"
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw size={14} />}
            onClick={loadSessions}
          />
          <Button
            type="button"
            text="Logout Other Devices"
            variant="danger"
            size="sm"
            leftIcon={<LogOut size={14} />}
            isLoading={revokingOthers}
            disabled={otherSessionsCount === 0}
            onClick={handleRevokeOthers}
          />
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="py-10 text-center text-xs text-text-muted">
          No active sessions found.
        </div>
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
                      {session.isCurrent && <Badge label="This Device" variant="info" />}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                      <span>Device: {session.device || "Desktop"}</span>
                      <span>IP: {session.ipAddress || "—"}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} />
                        Last active: {formatDateTime(session.lastActiveAt)}
                      </span>
                      <span>Signed in: {formatDateTime(session.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  <Button
                    type="button"
                    text={session.isCurrent ? "Sign Out" : "Logout Device"}
                    variant="outline"
                    size="sm"
                    leftIcon={<LogOut size={14} />}
                    isLoading={busyId === session.id}
                    onClick={() => handleRevokeOne(session)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
