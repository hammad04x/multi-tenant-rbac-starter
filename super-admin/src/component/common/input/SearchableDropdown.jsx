import React from "react";
import Select from "react-select";
import InfoTooltip from "../tooltip/InfoTooltip";

const SearchableDropdown = ({
  label,
  required,
  options = [],
  value,
  onChange,
  placeholder = "Select...",
  isClearable = true,
  isDisabled = false,
  error,
  tooltip,
}) => {
  const customStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: "40px",
      borderRadius: "6px",
      backgroundColor: "var(--color-surface-elevated)",
      borderColor: error
        ? "var(--color-status-danger)"
        : state.isFocused
          ? "var(--color-brand-primary)"
          : "var(--color-border-default)",
      boxShadow: state.isFocused ? "0 0 0 2px var(--color-brand-primary-subdued)" : "none",
      "&:hover": {
        borderColor: error ? "var(--color-status-danger)" : "var(--color-border-emphasis)",
      },
      fontSize: "0.875rem",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "var(--color-brand-primary)"
        : state.isFocused
          ? "var(--color-brand-primary-subdued)"
          : "var(--color-surface-elevated)",
      color: state.isSelected ? "var(--color-text-inverted)" : "var(--color-text-primary)",
      fontSize: "0.875rem",
      cursor: "pointer",
    }),
  };

  return (
    <div className="w-full">
      {label && (
        <div className="flex items-center gap-1.5 mb-1.5">
          <label className="text-xs sm:text-sm font-medium text-text-secondary">
            {label}
            {required && <span className="text-status-danger ml-0.5">*</span>}
          </label>
          {tooltip && <InfoTooltip text={tooltip} />}
        </div>
      )}
      <Select
        options={options}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        isClearable={isClearable}
        isDisabled={isDisabled}
        styles={customStyles}
      />
      {error && <p className="text-xs text-status-danger font-medium mt-1 px-0.5">{error}</p>}
    </div>
  );
};

export default SearchableDropdown;
