import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  BedDouble,
  CalendarCheck,
  Users,
  Wallet,
  Calendar,
  Eye,
  CheckCircle,
  Trash2,
} from "@/component/common/icons";
import {
  ActionDropdown,
  Button,
  Card,
  DashboardSkeleton,
  DeleteModal,
  DetailModal,
  KpiCard,
  SectionHeading,
  CommonTable,
} from "@/component/common";
import { getDashboardOverview } from "@/lib/fetcher";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "@/lib/toast";

const TIMEFRAME_OPTIONS = [
  { label: "Last 7 Days", value: "last7" },
  { label: "Last 30 Days", value: "last30" },
  { label: "Last 6 Months", value: "last6" },
  { label: "All Time", value: "all" },
];

const MOCK_REVENUE_DATA = [
  { month: "Jul", revenue: 420000, bookings: 310 },
  { month: "Aug", revenue: 510000, bookings: 385 },
  { month: "Sep", revenue: 485000, bookings: 360 },
  { month: "Oct", revenue: 640000, bookings: 470 },
  { month: "Nov", revenue: 720000, bookings: 530 },
  { month: "Dec", revenue: 890000, bookings: 645 },
];

const MOCK_RECENT_BOOKINGS = [
  {
    id: "BK-1042",
    guestName: "Aarav Sharma",
    hotelName: "Grand Himalayan Resort",
    checkIn: "26 Dec 2026",
    amount: "₹24,500",
    status: "Confirmed",
  },
  {
    id: "BK-1041",
    guestName: "Priya Nair",
    hotelName: "Oceanic Breeze Suites",
    checkIn: "27 Dec 2026",
    amount: "₹18,200",
    status: "Pending",
  },
  {
    id: "BK-1040",
    guestName: "Rohan Verma",
    hotelName: "Royal Heritage Palace",
    checkIn: "24 Dec 2026",
    amount: "₹42,000",
    status: "Ongoing",
  },
  {
    id: "BK-1039",
    guestName: "Sneha Patel",
    hotelName: "Lakeside Boutique Villa",
    checkIn: "21 Dec 2026",
    amount: "₹15,800",
    status: "Completed",
  },
  {
    id: "BK-1038",
    guestName: "Kabir Mehta",
    hotelName: "Urban Horizon Hotel",
    checkIn: "20 Dec 2026",
    amount: "₹9,600",
    status: "Cancelled",
  },
];

const MOCK_TOP_HOTELS = [
  { name: "Grand Himalayan Resort", city: "Manali", occupancy: "92%", revenue: "₹12.4L" },
  { name: "Royal Heritage Palace", city: "Udaipur", occupancy: "88%", revenue: "₹10.8L" },
  { name: "Oceanic Breeze Suites", city: "Goa", occupancy: "84%", revenue: "₹9.1L" },
  { name: "Lakeside Boutique Villa", city: "Nainital", occupancy: "79%", revenue: "₹6.5L" },
];

export default function Dashboard() {
  const { canRead } = usePermission("dashboard");
  const [timeframe, setTimeframe] = useState("last30");
  const [timeframeLabel, setTimeframeLabel] = useState("Last 30 Days");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: "₹36.65L",
    totalHotels: "148",
    activeBookings: "1,284",
    pendingVendors: "12",
  });
  const [recentBookings, setRecentBookings] = useState(MOCK_RECENT_BOOKINGS);
  const [revenueSeries, setRevenueSeries] = useState(MOCK_REVENUE_DATA);

  const [detailRow, setDetailRow] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  useEffect(() => {
    if (!canRead) return;
    let active = true;
    const fetchOverview = async () => {
      const res = await getDashboardOverview({ timeframe });
      if (!active) return;

      if (!res?.error && res?.data?.data) {
        const d = res.data.data;
        if (d.stats) setStats(d.stats);
        if (d.recentBookings) setRecentBookings(d.recentBookings);
        if (d.revenueSeries) setRevenueSeries(d.revenueSeries);
      }
      setLoading(false);
    };

    fetchOverview();
    return () => {
      active = false;
    };
  }, [timeframe, canRead]);

  if (!canRead) {
    return (
      <Card className="p-8 text-center space-y-2">
        <h2 className="text-base font-semibold text-text-primary">Welcome to HotelSuite</h2>
        <p className="text-xs text-text-muted">
          Use the sidebar to access the modules assigned to your role.
        </p>
      </Card>
    );
  }

  const bookingColumns = [
    { key: "id", label: "Booking ID" },
    { key: "guestName", label: "Guest" },
    { key: "hotelName", label: "Hotel / Property" },
    { key: "checkIn", label: "Check-In" },
    { key: "amount", label: "Amount" },
    { key: "status", label: "Status", type: "status" },
    {
      key: "action",
      label: "Action",
      type: "action",
      actions: (row) => [
        {
          label: "View Details",
          icon: <Eye size={14} />,
          onClick: () => {
            setDetailRow(row);
            setIsDetailOpen(true);
          },
        },
        {
          label: "Approve",
          icon: <CheckCircle size={14} />,
          disabled: row.status === "Confirmed" || row.status === "Completed",
          onClick: () => {
            setRecentBookings((prev) =>
              prev.map((item) => (item.id === row.id ? { ...item, status: "Confirmed" } : item))
            );
            toast.success({
              title: "Booking Confirmed",
              description: `${row.id} marked as Confirmed`,
            });
          },
        },
        {
          label: "Delete",
          icon: <Trash2 size={14} />,
          danger: true,
          onClick: () => {
            setDeleteTarget(row);
            setIsDeleteOpen(true);
          },
        },
      ],
    },
  ];

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6 w-full min-w-0">
      <SectionHeading
        title="Hotel Dashboard"
        description="Monitor room occupancy, check-ins, guest bookings, and daily revenue."
        action={
          <>
            <ActionDropdown
              text={timeframeLabel}
              icon={<Calendar size={15} />}
              options={TIMEFRAME_OPTIONS}
              onSelect={(opt) => {
                setTimeframe(opt.value);
                setTimeframeLabel(opt.label);
              }}
            />
            <Button text="Manage Rooms" variant="primary" href="/admin/rooms" />
          </>
        }
      />

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Revenue"
          value={stats.totalRevenue}
          trend="+14.2%"
          trendUp={true}
          subtitle="vs previous period"
          icon={Wallet}
          tone="primary"
        />
        <KpiCard
          title="Available Rooms"
          value={stats.totalHotels}
          trend="+8"
          trendUp={true}
          subtitle="ready for check-in"
          icon={BedDouble}
          tone="info"
        />
        <KpiCard
          title="Active Bookings"
          value={stats.activeBookings}
          trend="+9.5%"
          trendUp={true}
          subtitle="current reservations"
          icon={CalendarCheck}
          tone="success"
        />
        <KpiCard
          title="Today's Check-Ins"
          value={stats.pendingVendors}
          trend="+4"
          trendUp={true}
          subtitle="arriving today"
          icon={Users}
          tone="warning"
        />
      </div>

      {/* Charts & Top Hotels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card title="Revenue Overview" className="lg:col-span-2">
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-brand-primary)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--color-brand-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-default)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "var(--color-text-muted)" }} />
                <YAxis
                  tick={{ fontSize: 12, fill: "var(--color-text-muted)" }}
                  tickFormatter={(val) => `₹${Math.round(val / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="var(--color-brand-primary)"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Top Performing Hotels">
          <div className="space-y-3">
            {MOCK_TOP_HOTELS.map((hotel, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-md border border-border-subtle hover:bg-surface-subtle transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">{hotel.name}</p>
                  <p className="text-xs text-text-muted">
                    {hotel.city} • Occupancy {hotel.occupancy}
                  </p>
                </div>
                <span className="text-sm font-semibold text-brand-primary shrink-0 ml-2">
                  {hotel.revenue}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Bookings Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Recent Hotel Bookings</h2>
          <Button text="View All" variant="outline" size="sm" href="/admin/bookings" />
        </div>
        <CommonTable columns={bookingColumns} data={recentBookings} />
      </div>

      <DetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title={`Booking ${detailRow?.id || ""}`}
        subtitle={detailRow?.hotelName}
        status={detailRow?.status}
        fields={
          detailRow
            ? [
                { label: "Booking ID", value: detailRow.id },
                { label: "Guest Name", value: detailRow.guestName },
                { label: "Hotel", value: detailRow.hotelName },
                { label: "Check-In", value: detailRow.checkIn },
                { label: "Amount", value: detailRow.amount },
              ]
            : []
        }
      />

      <DeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Booking"
        description="This action will permanently remove the booking record."
        confirmText={deleteTarget?.id || ""}
        onConfirm={() => {
          setRecentBookings((prev) => prev.filter((item) => item.id !== deleteTarget.id));
          toast.success({
            title: "Booking Deleted",
            description: `${deleteTarget.id} has been removed.`,
          });
          setIsDeleteOpen(false);
        }}
      />
    </div>
  );
}
