import React from "react";

const VARIANT_CLASSES = {
  primary: "bg-brand-primary-subdued text-brand-primary border-brand-primary/20",
  success: "bg-status-success-subdued text-status-success border-status-success/20",
  warning: "bg-status-warning-subdued text-status-warning border-status-warning/20",
  danger: "bg-status-danger-subdued text-status-danger border-status-danger/20",
  info: "bg-status-info-subdued text-status-info border-status-info/20",
  neutral: "bg-status-neutral-subdued text-status-neutral border-border-default",
};

const STATUS_MAP = {
  approved: "success",
  verified: "success",
  completed: "success",
  active: "success",
  paid: "success",
  confirmed: "info",
  ongoing: "primary",
  pending: "warning",
  processing: "warning",
  rejected: "danger",
  cancelled: "danger",
  suspended: "danger",
  draft: "neutral",
  inactive: "neutral",
};

export function resolveBadgeVariant(status) {
  if (!status) return "neutral";
  return STATUS_MAP[String(status).trim().toLowerCase()] || "neutral";
}

export default function Badge({
  children,
  label,
  status,
  variant,
  className = "",
}) {
  const resolved = variant || resolveBadgeVariant(status || label);
  const style = VARIANT_CLASSES[resolved] || VARIANT_CLASSES.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border ${style} ${className}`}
    >
      {children ?? label ?? status}
    </span>
  );
}
