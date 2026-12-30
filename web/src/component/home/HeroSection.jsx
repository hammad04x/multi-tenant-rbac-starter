import React, { useState } from "react";
import { MapPin, Calendar, Users, Search, Sparkles } from "@/component/common/icons";
import { Badge, Button, Card, Input } from "@/component/common";

export default function HeroSection() {
  const [searchForm, setSearchForm] = useState({
    destination: "",
    checkIn: "",
    guests: "2 Guests",
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const roomsEl = document.getElementById("rooms");
    roomsEl?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="bg-surface-elevated border-b border-border-default">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-3xl mx-auto text-center space-y-5">
          <Badge variant="primary">
            <Sparkles size={13} />
            Curated Hotels & Luxury Suites
          </Badge>

          <h1 className="text-3xl sm:text-5xl font-semibold text-text-primary leading-tight tracking-tight">
            Find Your Perfect Stay Across Top Destinations
          </h1>

          <p className="text-sm sm:text-base text-text-muted max-w-2xl mx-auto leading-relaxed">
            Book verified boutique hotels, heritage palaces, and scenic resorts with instant
            confirmation, transparent pricing, and 24/7 guest support.
          </p>
        </div>

        {/* Search Bar Card */}
        <Card padding="md" className="mt-10 max-w-4xl mx-auto shadow-md">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <Input
              label="Destination"
              placeholder="Manali, Udaipur, Goa..."
              startIcon={<MapPin size={15} />}
              value={searchForm.destination}
              onChange={(e) => setSearchForm((p) => ({ ...p, destination: e.target.value }))}
            />

            <Input
              label="Check-In Date"
              type="date"
              startIcon={<Calendar size={15} />}
              value={searchForm.checkIn}
              onChange={(e) => setSearchForm((p) => ({ ...p, checkIn: e.target.value }))}
            />

            <Input
              label="Guests"
              type="select"
              startIcon={<Users size={15} />}
              value={searchForm.guests}
              onChange={(e) => setSearchForm((p) => ({ ...p, guests: e.target.value }))}
              options={["1 Guest", "2 Guests", "3 Guests", "4+ Guests"]}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              text="Search Stays"
              leftIcon={<Search size={16} />}
              className="w-full"
            />
          </form>
        </Card>

        {/* Stats Row */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto text-center">
          {[
            { value: "150+", label: "Verified Hotels" },
            { value: "25+", label: "Top Cities" },
            { value: "4.9/5", label: "Guest Rating" },
            { value: "24/7", label: "Concierge Support" },
          ].map((stat, idx) => (
            <div key={idx} className="p-3 rounded-md bg-canvas-base border border-border-subtle">
              <p className="text-xl sm:text-2xl font-semibold text-brand-primary">{stat.value}</p>
              <p className="text-xs text-text-muted mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
