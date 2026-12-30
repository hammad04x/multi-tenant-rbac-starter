import React from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import Card from "../cards/Card";

const DashboardSkeleton = () => (
  <div className="space-y-6 w-full">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <Skeleton height={28} width={220} />
        <Skeleton height={16} width={300} className="mt-1" />
      </div>
      <Skeleton height={38} width={140} />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} padding="md">
          <Skeleton height={16} width="50%" />
          <Skeleton height={30} width="70%" className="mt-2" />
          <Skeleton height={14} width="40%" className="mt-4" />
        </Card>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card padding="md" className="lg:col-span-2">
        <Skeleton height={22} width={180} className="mb-4" />
        <Skeleton height={240} />
      </Card>
      <Card padding="md">
        <Skeleton height={22} width={150} className="mb-4" />
        <Skeleton height={240} />
      </Card>
    </div>
  </div>
);

export default DashboardSkeleton;
