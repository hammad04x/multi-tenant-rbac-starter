import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

const ActionModal = ({ close, buttonRect, actions = [], row }) => {
  const menuRef = useRef(null);
  const position =
    typeof window !== "undefined" && buttonRect && window.innerHeight - buttonRect.bottom < 200
      ? "top"
      : "bottom";

  useEffect(() => {
    if (!buttonRect) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        close();
      }
    };

    const handleScroll = () => close();

    const timeout = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll, true);
    }, 0);

    return () => {
      clearTimeout(timeout);
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [buttonRect, close]);

  if (typeof document === "undefined" || !buttonRect) return null;

  const style = {
    position: "fixed",
    zIndex: 9999,
    left: `${buttonRect.right - 176}px`,
    top: position === "bottom" ? `${buttonRect.bottom + 8}px` : "auto",
    bottom: position === "top" ? `${window.innerHeight - buttonRect.top + 8}px` : "auto",
  };

  const handleClick = (e, item) => {
    e.stopPropagation();

    const isDisabled = typeof item.disabled === "function" ? item.disabled(row) : item.disabled;
    if (isDisabled) return;

    if (item.onClick) {
      item.onClick(row, close);
    }

    if (!item.keepOpenOnClick) {
      close();
    }
  };

  return createPortal(
    <div
      ref={menuRef}
      style={style}
      className="w-44 min-w-max bg-surface-elevated shadow-xl rounded-md border border-border-default overflow-hidden animate-menu-in"
    >
      {actions.map((item, index) => {
        const isDisabled = typeof item.disabled === "function" ? item.disabled(row) : item.disabled;

        const commonClass = `
          w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition
          ${
            isDisabled
              ? "opacity-50 cursor-not-allowed bg-surface-subtle text-text-muted"
              : item.active
                ? "bg-brand-primary-subdued text-brand-primary"
                : item.danger
                  ? "text-status-danger hover:bg-status-danger-subdued"
                  : "text-text-secondary hover:bg-surface-subtle"
          }
        `;

        const content = (
          <>
            <span className={item.danger ? "text-status-danger" : "text-text-muted"}>
              {typeof item.icon === "function" ? item.icon(row) : item.icon}
            </span>
            {typeof item.label === "function" ? item.label(row) : item.label}
          </>
        );

        if (item.href) {
          const link = typeof item.href === "function" ? item.href(row) : item.href;
          return (
            <Link key={index} href={link} onClick={(e) => handleClick(e, item)} className={commonClass}>
              {content}
            </Link>
          );
        }

        return (
          <button
            key={index}
            onClick={(e) => handleClick(e, item)}
            className={commonClass}
            disabled={isDisabled}
          >
            {content}
          </button>
        );
      })}
    </div>,
    document.body
  );
};

export default ActionModal;
