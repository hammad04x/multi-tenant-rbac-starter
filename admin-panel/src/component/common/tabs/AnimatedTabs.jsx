import React, { useEffect, useRef, useState, useCallback } from "react";

export default function AnimatedTabs({
  tabs = [],
  activeTab,
  onChange,
  className = "",
}) {
  const containerRef = useRef(null);
  const tabRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  const updateIndicator = useCallback(() => {
    const activeEl = tabRefs.current[activeTab];
    if (!activeEl) return;
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      ready: true,
    });
  }, [activeTab]);

  useEffect(() => {
    const raf = requestAnimationFrame(updateIndicator);
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") {
      return () => cancelAnimationFrame(raf);
    }

    const observer = new ResizeObserver(updateIndicator);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [updateIndicator, tabs]);

  if (tabs.length === 0) return null;

  return (
    <div
      ref={containerRef}
      role="tablist"
      className={`relative inline-flex items-center gap-1 bg-surface-subtle p-1 rounded-md border border-border-subtle shrink-0 ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-0 rounded-sm bg-brand-primary shadow-2xs transition-all duration-200 ease-out pointer-events-none"
        style={{
          width: indicator.width,
          transform: `translateX(${indicator.left}px)`,
          opacity: indicator.ready ? 1 : 0,
        }}
      />

      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              if (node) tabRefs.current[tab.id] = node;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(tab.id)}
            className={`relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm transition-colors duration-200 whitespace-nowrap cursor-pointer ${
              isActive
                ? "text-text-inverted"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
