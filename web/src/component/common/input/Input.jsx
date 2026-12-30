import React, { useId } from "react";

export default function Input({
  type = "text",
  id: providedId,
  label,
  options = [],
  startIcon,
  placeholder = "",
  className = "",
  ...props
}) {
  const generatedId = useId();
  const id = providedId || generatedId;

  const baseClass = `w-full bg-surface-elevated border border-border-default focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 rounded-md text-sm text-text-primary placeholder:text-text-muted focus:outline-none transition ${
    startIcon ? "pl-9" : "pl-3"
  } pr-3 py-2 ${className}`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-text-secondary mb-1">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {startIcon && (
          <span className="absolute left-3 text-text-muted pointer-events-none flex items-center">
            {startIcon}
          </span>
        )}
        {type === "select" ? (
          <select id={id} className={baseClass} {...props}>
            {options.map((opt, idx) => {
              const val = typeof opt === "object" ? opt.value : opt;
              const lbl = typeof opt === "object" ? opt.label : opt;
              return (
                <option key={idx} value={val}>
                  {lbl}
                </option>
              );
            })}
          </select>
        ) : (
          <input id={id} type={type} placeholder={placeholder} className={baseClass} {...props} />
        )}
      </div>
    </div>
  );
}
