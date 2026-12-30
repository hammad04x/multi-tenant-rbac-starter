import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { ArrowLeft, History, Monitor, ShieldCheck, User } from "@/component/common/icons";
import { AnimatedTabs, Button, Card, DashboardSkeleton, SectionHeading } from "@/component/common";
import { getHotelUserById } from "@/lib/fetcher";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "@/lib/toast";
import EmployeeInfoTab from "./tabs/EmployeeInfoTab";
import EmployeeSessionsTab from "./tabs/EmployeeSessionsTab";
import EmployeeLoginHistoryTab from "./tabs/EmployeeLoginHistoryTab";

export default function EmployeeDetailView({ staffId }) {
  const router = useRouter();
  const { canRead } = usePermission("users");
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("info");

  const loadEmployee = useCallback(async () => {
    if (!staffId || !canRead) return;
    setLoading(true);
    try {
      const res = await getHotelUserById(staffId);
      if (!res?.error && res?.data?.data) {
        setEmployee(res.data.data);
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
    } finally {
      setLoading(false);
    }
  }, [staffId, canRead]);

  useEffect(() => {
    if (!staffId || !canRead) return;
    let active = true;
    getHotelUserById(staffId).then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        setEmployee(res.data.data);
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [staffId, canRead]);

  if (!canRead) {
    return (
      <Card className="p-8 text-center space-y-2">
        <ShieldCheck size={28} className="mx-auto text-text-muted" />
        <h2 className="text-base font-semibold text-text-primary">Access Restricted</h2>
        <p className="text-xs text-text-muted">
          You do not have permission to view employee details.
        </p>
      </Card>
    );
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!employee) {
    return (
      <Card className="p-8 text-center space-y-3">
        <p className="text-sm font-medium text-text-primary">Employee not found</p>
        <Button
          text="Back to Users"
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft size={14} />}
          onClick={() => router.push("/admin/users")}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-5 w-full min-w-0">
      <SectionHeading
        title={employee.name}
        description={`${employee.roleName || "Staff"}${
          employee.employeeCode && employee.employeeCode !== "-"
            ? ` • ${employee.employeeCode}`
            : ""
        }`}
        action={
          <Button
            text="Back to Users"
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft size={14} />}
            onClick={() => router.push("/admin/users")}
          />
        }
      />

      <Card padding="sm">
        <AnimatedTabs
          activeTab={activeTab}
          tabs={[
            { id: "info", label: "Employee Information", icon: <User size={15} /> },
            { id: "sessions", label: "Active Sessions", icon: <Monitor size={15} /> },
            { id: "history", label: "Login History", icon: <History size={15} /> },
          ]}
          onChange={setActiveTab}
        />
      </Card>

      {activeTab === "info" && <EmployeeInfoTab employee={employee} />}

      {activeTab === "sessions" && (
        <EmployeeSessionsTab employee={employee} onRefresh={loadEmployee} />
      )}

      {activeTab === "history" && <EmployeeLoginHistoryTab staffId={staffId} />}
    </div>
  );
}
