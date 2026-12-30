import React from "react";
import { ArrowRight, CheckCircle } from "@/component/common/icons";
import { Button } from "@/component/common";

export default function CtaSection() {
  return (
    <section className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-brand-primary text-text-inverted rounded-md p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              Ready to Book Your Next Getaway?
            </h2>
            <p className="text-xs sm:text-sm text-text-inverted-muted leading-relaxed">
              Lock in member-only rates, flexible cancellation, and priority check-in at over 150+
              hotels across India.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-text-inverted-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={14} /> Free cancellation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={14} /> No hidden fees
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={14} /> 24/7 guest support
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              text="Explore Stays"
              variant="inverted"
              size="lg"
              rightIcon={<ArrowRight size={16} />}
              href="#rooms"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
