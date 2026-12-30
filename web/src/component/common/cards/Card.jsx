import React from "react";

const PADDING_CLASSES = {
  none: "p-0",
  sm: "p-3 sm:p-4",
  md: "p-4 sm:p-5",
  lg: "p-6 sm:p-8",
};

export default function Card({ children, padding = "md", className = "", ...props }) {
  const padClass = PADDING_CLASSES[padding] ?? PADDING_CLASSES.md;

  return (
    <div
      className={`bg-surface-elevated border border-border-default rounded-md shadow-2xs ${padClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
