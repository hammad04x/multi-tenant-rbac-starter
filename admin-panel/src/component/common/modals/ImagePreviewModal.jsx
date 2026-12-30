import React from "react";
import BaseModal from "./BaseModal";
import Button from "../buttons/Button";

export default function ImagePreviewModal({
  isOpen,
  onClose,
  src,
  alt = "Image preview",
  title = "Image Preview",
  subtitle,
}) {
  return (
    <BaseModal
      isOpen={isOpen && Boolean(src)}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      className="max-w-2xl"
      footer={<Button text="Close" variant="outline" size="sm" onClick={onClose} />}
    >
      {src && (
        <div className="flex items-center justify-center bg-surface-subtle rounded-md border border-border-subtle p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="max-h-[70dvh] w-auto max-w-full object-contain rounded-md"
          />
        </div>
      )}
    </BaseModal>
  );
}
