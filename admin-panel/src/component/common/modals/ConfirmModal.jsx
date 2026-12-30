import React from "react";
import BaseModal from "./BaseModal";
import Button from "../buttons/Button";
import { AlertTriangle } from "../icons";

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant = "primary",
  isLoading = false,
}) {
  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      disableClose={isLoading}
      footer={
        <>
          <Button
            text={cancelText}
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
          />
          <Button
            text={confirmText}
            variant={confirmVariant}
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
          />
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-md bg-status-warning-subdued text-status-warning flex items-center justify-center shrink-0">
          <AlertTriangle size={18} />
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
      </div>
    </BaseModal>
  );
}
