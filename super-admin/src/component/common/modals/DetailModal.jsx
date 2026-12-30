import React, { useState } from "react";
import BaseModal from "./BaseModal";
import Button from "../buttons/Button";
import Badge from "../badges/Badge";
import ImagePreviewModal from "./ImagePreviewModal";

export default function DetailModal({
  isOpen,
  onClose,
  title = "Details",
  subtitle,
  avatarUrl,
  fields = [],
  status,
  closeText = "Close",
}) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const initials =
    typeof title === "string"
      ? title
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() || "")
          .join("") || "D"
      : "D";

  return (
    <>
      <BaseModal
        isOpen={isOpen}
        onClose={onClose}
        title={
          <span className="inline-flex flex-wrap items-center gap-2.5">
            {avatarUrl !== undefined &&
              (avatarUrl ? (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="w-9 h-9 rounded-md bg-brand-primary-subdued text-brand-primary text-xs font-semibold inline-flex items-center justify-center shrink-0 overflow-hidden border border-border-subtle cursor-pointer hover:ring-2 hover:ring-brand-primary/30 transition"
                  title="Click to view full image"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={avatarUrl} alt={String(title)} className="w-full h-full object-cover" />
                </button>
              ) : (
                <span className="w-9 h-9 rounded-md bg-brand-primary-subdued text-brand-primary text-xs font-semibold inline-flex items-center justify-center shrink-0 overflow-hidden border border-border-subtle">
                  {initials}
                </span>
              ))}
            <span>{title}</span>
            {status && <Badge status={status} />}
          </span>
        }
        subtitle={subtitle}
        footer={<Button text={closeText} variant="outline" size="sm" onClick={onClose} />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {fields.map((field, idx) => (
            <div key={idx} className="space-y-0.5">
              <p className="text-xs font-medium text-text-muted">{field.label}</p>
              <p className="text-sm font-medium text-text-primary break-words">
                {field.value ?? "-"}
              </p>
            </div>
          ))}
        </div>
      </BaseModal>

      <ImagePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        src={avatarUrl}
        title={typeof title === "string" ? title : "Image Preview"}
        subtitle={subtitle}
      />
    </>
  );
}
