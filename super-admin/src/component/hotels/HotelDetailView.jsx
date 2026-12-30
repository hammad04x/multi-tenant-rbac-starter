import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { ArrowLeft, Search } from "@/component/common/icons";
import {
  AnimatedTabs,
  Badge,
  Button,
  Card,
  DashboardSkeleton,
  Input,
} from "@/component/common";
import { getHotelById, toggleHotelStatus } from "@/lib/fetcher";
import { toast } from "@/lib/toast";
import HotelInfoTab from "./tabs/HotelInfoTab";
import HotelStaffTab from "./tabs/HotelStaffTab";

export default function HotelDetailView({ hotelId }) {
  const router = useRouter();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [activeTab, setActiveTab] = useState("info");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!hotelId) return;
    let active = true;
    getHotelById(hotelId).then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        setHotel(res.data.data);
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [hotelId]);

  const handleToggleStatus = async () => {
    if (!hotel) return;
    setToggling(true);
    try {
      const res = await toggleHotelStatus(hotel.id);
      if (res?.error) {
        toast.error({ title: "Update Failed", description: res.error.message });
        return;
      }
      const nextStatus = res.data.data.status;
      setHotel((prev) => ({
        ...prev,
        status: nextStatus,
        isActive: nextStatus === "Active",
      }));
      toast.success({
        title: "Status Updated",
        description: `${hotel.name} is now ${nextStatus}`,
      });
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (!hotel) {
    return (
      <Card className="p-8 text-center space-y-3">
        <p className="text-sm text-text-muted">Hotel not found.</p>
        <Button
          text="Back to Hotels"
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft size={15} />}
          onClick={() => router.push("/admin/hotels")}
        />
      </Card>
    );
  }

  return (
    <div className="space-y-5 w-full min-w-0">
      <div>
        <Button
          text="Back to Hotels"
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft size={15} />}
          onClick={() => router.push("/admin/hotels")}
        />
      </div>

      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold text-text-primary">{hotel.name}</h1>
          <Badge status={hotel.status} />
        </div>
        <p className="text-sm text-text-muted">
          {hotel.city}, {hotel.state} • {hotel.slug}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <AnimatedTabs
          activeTab={activeTab}
          className="bg-surface-elevated self-start"
          tabs={[
            { id: "info", label: "Information" },
            { id: "staff", label: `Staff (${hotel.staffCount ?? 0})` },
          ]}
          onChange={setActiveTab}
        />

        {activeTab === "staff" && (
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search staff by name, email, code..."
              startIcon={<Search size={15} />}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
        )}
      </div>

      {activeTab === "info" && (
        <HotelInfoTab
          hotel={hotel}
          onToggleStatus={handleToggleStatus}
          toggling={toggling}
        />
      )}

      {activeTab === "staff" && (
        <HotelStaffTab
          key={debouncedSearch}
          hotelId={hotelId}
          searchQuery={debouncedSearch}
        />
      )}
    </div>
  );
}
