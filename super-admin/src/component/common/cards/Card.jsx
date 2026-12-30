import React from "react";

const PADDING_CLASSES = {
  none: "p-0",
  sm: "p-3 sm:p-4",
  md: "p-4 sm:p-5",
  lg: "p-6 sm:p-8",
};

export default function Card({
  children,
  title,
  subtitle,
  action,
  padding = "md",
  className = "",
  ...props
}) {
  const padClass = PADDING_CLASSES[padding] ?? PADDING_CLASSES.md;

  return (
    <div
      className={`bg-surface-elevated border border-border-default rounded-md shadow-2xs ${
        title || action ? "overflow-hidden" : ""
      } ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-border-subtle">
          <div className="min-w-0">
            {title && <h2 className="section-title">{title}</h2>}
            {subtitle && <p className="section-subtitle mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={padClass}>{children}</div>
    </div>
  );
}
