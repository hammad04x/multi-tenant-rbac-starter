import React, { useState, useRef, useEffect } from "react";
import { Clock } from "../icons";

const TimePicker12H = ({ value = "", onChange, placeholder = "Select time", className = "", error }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const parseValue = (val) => {
    if (!val) return { hour: "09", minute: "00", period: "AM" };
    const match = val.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) return { hour: "09", minute: "00", period: "AM" };
    let h = parseInt(match[1], 10);
    const m = match[2];
    let p = match[3]?.toUpperCase();
    if (!p) {
      p = h >= 12 ? "PM" : "AM";
      h = h % 12 || 12;
    }
    return { hour: String(h).padStart(2, "0"), minute: m, period: p };
  };

  const { hour, minute, period } = parseValue(value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateTime = (h, m, p) => {
    onChange?.(`${h}:${m} ${p}`);
  };

  const hours = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
  const minutes = ["00", "15", "30", "45"];

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between px-3 py-2 text-sm bg-surface-elevated border rounded-md text-left transition ${
          error ? "border-status-danger" : "border-border-default hover:border-border-emphasis"
        } ${className}`}
      >
        <span className={value ? "text-text-primary" : "text-text-muted"}>
          {value || placeholder}
        </span>
        <Clock size={16} className="text-text-muted" />
      </button>

      {isOpen && (
        <div className="absolute left-0 mt-1 w-56 bg-surface-elevated border border-border-default rounded-md shadow-lg z-50 p-3 flex gap-2">
          <div className="flex-1 max-h-40 overflow-y-auto no-scrollbar space-y-1">
            {hours.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => updateTime(h, minute, period)}
                className={`w-full text-xs py-1 rounded-sm ${
                  hour === h
                    ? "bg-brand-primary text-text-inverted font-semibold"
                    : "hover:bg-surface-subtle text-text-secondary"
                }`}
              >
                {h}
              </button>
            ))}
          </div>
          <div className="flex-1 max-h-40 overflow-y-auto no-scrollbar space-y-1">
            {minutes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => updateTime(hour, m, period)}
                className={`w-full text-xs py-1 rounded-sm ${
                  minute === m
                    ? "bg-brand-primary text-text-inverted font-semibold"
                    : "hover:bg-surface-subtle text-text-secondary"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            {["AM", "PM"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateTime(hour, minute, p)}
                className={`px-2 py-1 text-xs rounded-sm ${
                  period === p
                    ? "bg-brand-primary text-text-inverted font-semibold"
                    : "hover:bg-surface-subtle text-text-secondary"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TimePicker12H;
