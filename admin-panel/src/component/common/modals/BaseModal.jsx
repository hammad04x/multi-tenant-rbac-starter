import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "../icons";

const TRANSITION_MS = 200;

export default function BaseModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  disableClose = false,
  className = "",
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(false);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setRendered(true);
      setVisible(false);
    } else {
      setVisible(false);
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setVisible(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen || !rendered) return;
    const timer = setTimeout(() => setRendered(false), TRANSITION_MS + 20);
    return () => clearTimeout(timer);
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!rendered) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !disableClose && isOpen) {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [rendered, isOpen, disableClose, onClose]);

  if (!rendered || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[1000] flex items-center justify-center bg-surface-overlay backdrop-blur-xs p-4 transition-opacity duration-200 ease-out ${
        visible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onClick={() => {
        if (!disableClose && isOpen) onClose?.();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-surface-elevated border border-border-default rounded-md shadow-xl w-full ${
          /\bmax-w-/.test(className) ? "" : "max-w-lg"
        } max-h-[90dvh] flex flex-col overflow-hidden transition-all duration-200 ease-out ${
          visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-2"
        } ${className}`}
      >
        {(title || !disableClose) && (
          <div className="shrink-0 flex items-start justify-between gap-3 px-5 py-3 border-b border-border-subtle">
            <div className="min-w-0">
              {title && <h3 className="section-title">{title}</h3>}
              {subtitle && <p className="section-subtitle mt-0.5">{subtitle}</p>}
            </div>
            {!disableClose && (
              <button
                type="button"
                onClick={onClose}
                className="text-text-muted hover:text-text-primary p-1 rounded-sm hover:bg-surface-subtle transition"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            )}
          </div>
        )}

        <div className="px-5 py-4 flex-1 overflow-y-auto">{children}</div>

        {footer && (
          <div className="shrink-0 flex items-center justify-end gap-2.5 px-5 py-3 border-t border-border-subtle bg-surface-subtle">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
