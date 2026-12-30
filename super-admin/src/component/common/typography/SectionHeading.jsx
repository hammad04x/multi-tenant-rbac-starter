import React from "react";

export default function SectionHeading({ title, description, action, className = "" }) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        {title && <h1 className="page-title">{title}</h1>}
        {description && <p className="page-description">{description}</p>}
      </div>
      {action && <div className="flex items-center gap-2 shrink-0">{action}</div>}
    </div>
  );
}
