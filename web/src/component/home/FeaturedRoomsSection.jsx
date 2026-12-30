import React from "react";
import { BedDouble, MapPin, Star, ArrowRight } from "@/component/common/icons";
import { Badge, Button, Card, SectionHeading } from "@/component/common";

const FEATURED_STAYS = [
  {
    id: 1,
    name: "Grand Himalayan Resort",
    location: "Manali, Himachal Pradesh",
    category: "Mountain Suite",
    price: "₹6,500",
    rating: "4.9",
    badge: "Popular",
  },
  {
    id: 2,
    name: "Royal Heritage Palace",
    location: "Udaipur, Rajasthan",
    category: "Heritage Villa",
    price: "₹9,200",
    rating: "4.8",
    badge: "Luxury",
  },
  {
    id: 3,
    name: "Oceanic Breeze Suites",
    location: "North Goa, Goa",
    category: "Beachfront Room",
    price: "₹5,400",
    rating: "4.7",
    badge: "Best Value",
  },
];

export default function FeaturedRoomsSection() {
  return (
    <section id="rooms" className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <SectionHeading
            title="Featured Stays & Suites"
            description="Handpicked properties offering comfort, scenic views, and top-rated hospitality."
          />
          <Button
            text="View All Stays"
            variant="outline"
            size="md"
            rightIcon={<ArrowRight size={15} />}
            href="#contact"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_STAYS.map((stay) => (
            <Card key={stay.id} padding="none" className="overflow-hidden flex flex-col">
              {/* Visual Placeholder Header */}
              <div className="h-44 bg-brand-primary-subdued flex flex-col items-center justify-center relative border-b border-border-subtle">
                <BedDouble size={40} className="text-brand-primary opacity-80" />
                <div className="absolute top-3 left-3">
                  <Badge variant="primary">{stay.badge}</Badge>
                </div>
                <div className="absolute top-3 right-3">
                  <Badge variant="warning">
                    <Star size={12} />
                    {stay.rating}
                  </Badge>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs font-medium text-brand-accent">{stay.category}</p>
                  <h3 className="section-title mt-0.5">{stay.name}</h3>
                  <p className="flex items-center gap-1.5 text-xs text-text-muted mt-1.5">
                    <MapPin size={13} className="shrink-0" />
                    {stay.location}
                  </p>
                </div>

                <div className="pt-3 border-t border-border-subtle flex items-center justify-between">
                  <div>
                    <span className="text-lg font-semibold text-text-primary">{stay.price}</span>
                    <span className="text-xs text-text-muted"> / night</span>
                  </div>
                  <Button text="Book Stay" variant="primary" size="sm" href="#contact" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
