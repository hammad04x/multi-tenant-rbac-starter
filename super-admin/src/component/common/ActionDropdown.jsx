import React, { useState, useRef, useEffect } from "react";
import { ChevronDown } from "./icons";
import Button from "./buttons/Button";

const ActionDropdown = ({ text, icon, options = [], onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        text={text}
        variant="outline"
        size="md"
        leftIcon={icon}
        rightIcon={
          <ChevronDown
            className={`w-4 h-4 text-text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        }
        onClick={() => setIsOpen(!isOpen)}
      />

      {isOpen && (
        <div className="absolute right-0 mt-2 min-w-max bg-surface-elevated border border-border-default rounded-md shadow-lg z-20 py-1.5 px-1 animate-menu-in">
          {options.map((option, idx) => (
            <button
              key={idx}
              type="button"
              className="group w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-brand-primary-subdued rounded-sm transition-colors text-left whitespace-nowrap"
              onClick={() => {
                onSelect?.(option);
                setIsOpen(false);
              }}
            >
              {option.icon && (
                <span className="shrink-0 bg-surface-subtle p-1 rounded-sm group-hover:bg-surface-elevated transition-colors">
                  {option.icon}
                </span>
              )}
              <span className="font-medium text-xs text-text-secondary transition-colors group-hover:text-brand-primary">
                {option.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionDropdown;
