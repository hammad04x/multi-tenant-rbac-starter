import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Info } from "../icons";

const InfoTooltip = ({ text, preferredPosition = "top", className = "" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState(preferredPosition);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, height: 0 });
  const [horizontalOffset, setHorizontalOffset] = useState(0);
  const [arrowOffset, setArrowOffset] = useState(0);
  const triggerRef = useRef(null);
  const contentRef = useRef(null);

  const calculatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();

    setCoords({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });

    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;

    let newPosition = preferredPosition;
    if (preferredPosition === "top" && spaceAbove < 100 && spaceBelow > spaceAbove) {
      newPosition = "bottom";
    } else if (preferredPosition === "bottom" && spaceBelow < 100 && spaceAbove > spaceBelow) {
      newPosition = "top";
    }
    setPosition(newPosition);

    if (contentRef.current) {
      const contentRect = contentRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const padding = 15;
      const tooltipWidth = contentRect.width;
      const triggerCenter = rect.left + rect.width / 2;

      const idealLeft = triggerCenter - tooltipWidth / 2;
      const idealRight = idealLeft + tooltipWidth;

      let shift = 0;
      if (idealLeft < padding) {
        shift = padding - idealLeft;
      } else if (idealRight > viewportWidth - padding) {
        shift = viewportWidth - padding - idealRight;
      }

      setHorizontalOffset(shift);
      setArrowOffset(-shift);
    }
  }, [preferredPosition]);

  useEffect(() => {
    if (isVisible) {
      setTimeout(calculatePosition, 0);
      window.addEventListener("scroll", calculatePosition, true);
      window.addEventListener("resize", calculatePosition);
    }
    return () => {
      window.removeEventListener("scroll", calculatePosition, true);
      window.removeEventListener("resize", calculatePosition);
    };
  }, [isVisible, text, calculatePosition]);

  const renderTooltip = () => {
    if (!isVisible && !coords.width) return null;

    const top = position === "top" ? coords.top - 8 : coords.top + coords.height + 8;
    const left = coords.left + coords.width / 2;

    return (
      <div
        ref={contentRef}
        className={`fixed z-[99999] w-max max-w-[250px] px-3 py-2 bg-surface-elevated text-text-secondary text-xs font-medium leading-relaxed rounded-md shadow-md border border-border-default transition-all duration-200 ease-in-out ${
          isVisible ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        style={{
          top: `${top}px`,
          left: `${left}px`,
          transform: `translateX(calc(-50% + ${horizontalOffset}px)) ${
            position === "top" ? "translateY(-100%)" : "translateY(0)"
          } scale(${isVisible ? "1" : "0.95"})`,
          pointerEvents: isVisible ? "auto" : "none",
        }}
      >
        {text}
        <div
          className={`absolute left-1/2 w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent ${
            position === "top"
              ? "top-full border-t-[7px] border-t-surface-elevated"
              : "bottom-full border-b-[7px] border-b-surface-elevated"
          }`}
          style={{ transform: `translateX(calc(-50% + ${arrowOffset}px))` }}
        />
      </div>
    );
  };

  return (
    <div className={`relative inline-block ${className}`} ref={triggerRef}>
      <div
        className="cursor-pointer text-text-muted hover:text-brand-primary transition-colors flex items-center justify-center"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onClick={() => setIsVisible(!isVisible)}
        aria-label="Toggle information"
      >
        <Info size={15} />
      </div>

      {typeof document !== "undefined" && createPortal(renderTooltip(), document.body)}
    </div>
  );
};

export default InfoTooltip;
