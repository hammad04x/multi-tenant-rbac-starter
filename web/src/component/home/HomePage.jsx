import React from "react";
import HeroSection from "./HeroSection";
import FeaturedRoomsSection from "./FeaturedRoomsSection";
import FeaturesSection from "./FeaturesSection";
import CtaSection from "./CtaSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedRoomsSection />
      <FeaturesSection />
      <CtaSection />
    </>
  );
}
