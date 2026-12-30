"use client";

import React from "react";
import { sileo as baseSileo, Toaster } from "sileo";

let toastCounter = 0;
const generateToastId = () => `super-admin-toast-${Date.now()}-${++toastCounter}`;

const MAX_HEADER_TITLE_LENGTH = 28;

const getDefaultTitle = (method) => {
  switch (method) {
    case "success":
      return "Success";
    case "error":
      return "Error";
    case "warning":
      return "Warning";
    case "info":
      return "Information";
    case "loading":
      return "Loading";
    case "action":
      return "Action Required";
    default:
      return "Notice";
  }
};

function ToastDescriptionWithDismiss({ title, description, onDismiss, showDismissLink = false }) {
  return React.createElement(
    "div",
    { className: "flex flex-col gap-1.5 w-full text-left" },
    title
      ? React.createElement(
          "div",
          { className: "font-semibold text-text-primary text-sm leading-snug break-words" },
          title
        )
      : null,
    description
      ? React.createElement(
          "div",
          { className: "text-xs text-text-muted leading-relaxed break-words" },
          description
        )
      : null,
    showDismissLink
      ? React.createElement(
          "div",
          { className: "flex items-center justify-end pt-1" },
          React.createElement(
            "button",
            {
              type: "button",
              "data-sileo-button": true,
              onClick: (e) => {
                if (e) {
                  e.preventDefault?.();
                  e.stopPropagation?.();
                }
                onDismiss();
              },
              className:
                "text-xs font-semibold underline opacity-80 hover:opacity-100 transition-opacity cursor-pointer bg-transparent border-0 p-0 text-inherit",
              "aria-label": "Dismiss notification",
            },
            "Dismiss"
          )
        )
      : null
  );
}

const isDismissButton = (btn) => {
  if (!btn || typeof btn.title !== "string") return false;
  const t = btn.title.trim().toLowerCase();
  return t === "dismiss" || t === "close";
};

const normalizeOptions = (rawOptions, extraOptions = {}, method = "show") => {
  let opts = {};
  if (typeof rawOptions === "string") {
    opts = { title: rawOptions, ...extraOptions };
  } else if (rawOptions && typeof rawOptions === "object") {
    opts = { ...rawOptions, ...extraOptions };
  } else {
    opts = { ...extraOptions };
  }

  const rawTitle = typeof opts.title === "string" ? opts.title.trim() : "";

  if (rawTitle.length > MAX_HEADER_TITLE_LENGTH) {
    opts._fullTitle = rawTitle;
    opts.title = getDefaultTitle(method || opts.type);
  }

  return opts;
};

const attachDismissToOptions = (rawOptions = {}, extraOptions = {}, toastId, method = "show") => {
  const opts = normalizeOptions(rawOptions, extraOptions, method);
  const id = opts.id || toastId;

  const bodyTitle = opts._fullTitle || null;
  const bodyDesc = opts.description;
  const hasBodyContent = Boolean(bodyTitle || bodyDesc);

  if (opts.button) {
    if (isDismissButton(opts.button)) {
      const originalOnClick = opts.button.onClick;
      return {
        ...opts,
        id,
        description: hasBodyContent
          ? React.createElement(ToastDescriptionWithDismiss, {
              title: bodyTitle,
              description: bodyDesc,
              onDismiss: () => baseSileo.dismiss(id),
              showDismissLink: false,
            })
          : undefined,
        button: {
          ...opts.button,
          onClick: () => {
            try {
              originalOnClick?.();
            } finally {
              baseSileo.dismiss(id);
            }
          },
        },
      };
    }

    return {
      ...opts,
      id,
      description: React.createElement(ToastDescriptionWithDismiss, {
        title: bodyTitle,
        description: bodyDesc,
        onDismiss: () => baseSileo.dismiss(id),
        showDismissLink: true,
      }),
    };
  }

  return {
    ...opts,
    id,
    description: hasBodyContent
      ? React.createElement(ToastDescriptionWithDismiss, {
          title: bodyTitle,
          description: bodyDesc,
          onDismiss: () => baseSileo.dismiss(id),
          showDismissLink: false,
        })
      : undefined,
    button: {
      title: "Dismiss",
      onClick: () => {
        baseSileo.dismiss(id);
      },
    },
  };
};

const createWrappedMethod = (methodName) => {
  return (rawOptions, extraOptions) => {
    const opts = normalizeOptions(rawOptions, extraOptions, methodName);
    const toastId = opts.id || generateToastId();
    const finalOptions = attachDismissToOptions(opts, {}, toastId, methodName);
    return baseSileo[methodName](finalOptions);
  };
};

export const sileo = {
  show: createWrappedMethod("show"),
  success: createWrappedMethod("success"),
  error: createWrappedMethod("error"),
  warning: createWrappedMethod("warning"),
  info: createWrappedMethod("info"),
  action: createWrappedMethod("action"),

  loading: (rawOptions, extraOptions) => {
    const opts = normalizeOptions(rawOptions, extraOptions, "loading");
    const toastId = opts.id || generateToastId();
    const finalOptions = attachDismissToOptions(
      { ...opts, type: "loading", duration: null },
      {},
      toastId,
      "loading"
    );
    return baseSileo.show(finalOptions);
  },

  promise: (promise, opts = {}) => {
    const toastId = opts.id || generateToastId();

    const wrappedLoading = attachDismissToOptions(opts.loading || {}, {}, toastId, "loading");
    wrappedLoading.id = toastId;

    const wrappedSuccess = (data) => {
      const resolved =
        typeof opts.success === "function" ? opts.success(data) : opts.success || {};
      return attachDismissToOptions(resolved, {}, toastId, "success");
    };

    const wrappedError = (err) => {
      const resolved =
        typeof opts.error === "function" ? opts.error(err) : opts.error || {};
      return attachDismissToOptions(resolved, {}, toastId, "error");
    };

    const wrappedAction = opts.action
      ? (data) => {
          const resolved =
            typeof opts.action === "function" ? opts.action(data) : opts.action || {};
          return attachDismissToOptions(resolved, {}, toastId, "action");
        }
      : undefined;

    return baseSileo.promise(promise, {
      ...opts,
      id: toastId,
      loading: wrappedLoading,
      success: wrappedSuccess,
      error: wrappedError,
      ...(wrappedAction ? { action: wrappedAction } : {}),
    });
  },

  dismiss: (id) => baseSileo.dismiss(id),
  clear: (position) => baseSileo.clear(position),
};

const callableToast = (rawOptions, extraOptions) => sileo.show(rawOptions, extraOptions);
Object.assign(callableToast, sileo);

export const toast = callableToast;
export { Toaster };
export default sileo;
