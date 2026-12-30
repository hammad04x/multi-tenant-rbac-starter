import React from "react";
import { ShieldCheck, Clock, Wifi, Coffee } from "@/component/common/icons";
import { Card, SectionHeading } from "@/component/common";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Verified Properties",
    description: "Every hotel and suite is inspected for quality, safety, and hygiene standards.",
  },
  {
    icon: Clock,
    title: "Instant Confirmation",
    description: "Real-time room availability with immediate booking confirmation and digital check-in.",
  },
  {
    icon: Wifi,
    title: "Work-Ready Amenities",
    description: "High-speed Wi-Fi, quiet lounges, and ergonomic workspaces across all stays.",
  },
  {
    icon: Coffee,
    title: "Complimentary Breakfast",
    description: "Enjoy freshly prepared breakfast and flexible dining options at partner hotels.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="features" className="py-14 sm:py-16 bg-surface-elevated border-y border-border-default">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          title="Why Choose HotelSuite"
          description="Designed for effortless travel planning, transparent pricing, and memorable stays."
          className="mb-10"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <Card key={idx} padding="md" className="space-y-3">
                <div className="w-10 h-10 rounded-md bg-brand-primary-subdued text-brand-primary flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <h3 className="text-base font-semibold text-text-primary">{feature.title}</h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
