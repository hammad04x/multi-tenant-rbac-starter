import Dashboard from "@/component/dashboard/Dashboard";
import SEOHead from "@/component/common/SEOHead";
import React from "react";

const DashboardPage = () => {
  return (
    <div className="w-full min-w-0">
      <SEOHead title="Dashboard | Super Admin" description="Super Admin Hotel Management Dashboard" />
      <Dashboard />
    </div>
  );
};

export default DashboardPage;
