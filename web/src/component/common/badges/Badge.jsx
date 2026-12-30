import React from "react";

const VARIANT_CLASSES = {
  primary: "bg-brand-primary-subdued text-brand-primary border-brand-primary/20",
  success: "bg-status-success-subdued text-status-success border-status-success/20",
  warning: "bg-status-warning-subdued text-status-warning border-status-warning/20",
  info: "bg-status-info-subdued text-status-info border-status-info/20",
  neutral: "bg-status-neutral-subdued text-status-neutral border-border-default",
};

export default function Badge({ children, variant = "primary", className = "" }) {
  const style = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border ${style} ${className}`}
    >
      {children}
    </span>
  );
}
