import React, { useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  Mail,
  Phone,
  Shield,
  User,
  Wallet,
} from "@/component/common/icons";
import { Badge, Card, ImagePreviewModal } from "@/component/common";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "S";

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

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5 min-w-0">
      {Icon && <Icon size={15} className="text-text-muted mt-0.5 shrink-0" />}
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs text-text-muted">{label}</p>
        <div className="text-sm font-medium text-text-primary break-words">{value || "—"}</div>
      </div>
    </div>
  );
}

export default function EmployeeInfoTab({ employee }) {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!employee) return null;

  const sessions = employee.sessions || [];

  return (
    <>
      <Card className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border-subtle">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => employee.avatarUrl && setPreviewOpen(true)}
              disabled={!employee.avatarUrl}
              title={employee.avatarUrl ? "Click to preview photo" : undefined}
              className={`w-14 h-14 rounded-md bg-brand-primary text-text-inverted font-semibold text-base flex items-center justify-center shrink-0 overflow-hidden border border-border-subtle ${
                employee.avatarUrl
                  ? "cursor-pointer hover:opacity-90 transition-opacity"
                  : "cursor-default"
              }`}
            >
              {employee.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={employee.avatarUrl}
                  alt={employee.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(employee.name)
              )}
            </button>

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-text-primary truncate">
                  {employee.name}
                </h2>
                <Badge status={employee.status} />
                <Badge
                  label={employee.isLoggedIn ? "Logged In" : "Offline"}
                  variant={employee.isLoggedIn ? "success" : "neutral"}
                />
                {employee.isLoginBlocked && <Badge label="Locked" variant="danger" />}
              </div>
              <p className="text-xs text-text-muted truncate">
                {employee.roleName || "Staff"}
                {employee.employeeCode && employee.employeeCode !== "-"
                  ? ` • ${employee.employeeCode}`
                  : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
          <InfoItem icon={Shield} label="Employee Code" value={employee.employeeCode} />
          <InfoItem icon={Mail} label="Email Address" value={employee.email} />
          <InfoItem icon={Phone} label="Mobile Number" value={employee.phone} />
          <InfoItem icon={Shield} label="Role" value={employee.roleName} />
          <InfoItem icon={Building2} label="Department" value={employee.department} />
          <InfoItem icon={User} label="Designation" value={employee.designation} />
          <InfoItem icon={Clock} label="Shift" value={employee.shift} />
          <InfoItem
            icon={Wallet}
            label="Base Salary"
            value={
              employee.baseSalary !== null && employee.baseSalary !== undefined
                ? `₹${Number(employee.baseSalary).toLocaleString("en-IN")}`
                : "—"
            }
          />
          <InfoItem
            icon={CheckCircle}
            label="Current Login Status"
            value={
              employee.isLoggedIn
                ? `Logged In (${sessions.length} active session${sessions.length > 1 ? "s" : ""})`
                : "Not currently logged in"
            }
          />
          <InfoItem
            icon={Calendar}
            label="Last Login"
            value={formatDateTime(employee.lastLoginAt)}
          />
          <InfoItem
            icon={Calendar}
            label="Joined On"
            value={formatDateTime(employee.createdAt)}
          />
        </div>
      </Card>

      <ImagePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        src={employee.avatarUrl}
        alt={employee.name}
        title={employee.name}
        subtitle={employee.roleName || employee.employeeCode || ""}
      />
    </>
  );
}
