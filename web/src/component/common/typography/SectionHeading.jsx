import React from "react";

export default function SectionHeading({ title, description, align = "left", className = "" }) {
  const alignClass = align === "center" ? "text-center mx-auto max-w-2xl" : "";
  return (
    <div className={`${alignClass} ${className}`}>
      {title && <h2 className="page-title">{title}</h2>}
      {description && <p className="page-description">{description}</p>}
    </div>
  );
}
