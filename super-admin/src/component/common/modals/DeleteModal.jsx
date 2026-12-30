import React, { useState } from "react";
import BaseModal from "./BaseModal";
import Button from "../buttons/Button";
import Input from "../input/Input";
import { Trash2 } from "../icons";

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Item",
  description = "This action cannot be undone. Please type the exact identifier below to confirm deletion.",
  confirmText = "",
  buttonText = "Delete",
  cancelText = "Cancel",
  isLoading = false,
}) {
  const [typedValue, setTypedValue] = useState("");
  const requiresMatch = Boolean(confirmText);
  const isMatched = !requiresMatch || typedValue.trim() === confirmText.trim();

  const handleClose = () => {
    setTypedValue("");
    onClose?.();
  };

  const handleConfirm = async () => {
    if (!isMatched) return;
    await onConfirm?.();
    setTypedValue("");
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={handleClose}
      title={title}
      disableClose={isLoading}
      footer={
        <>
          <Button
            text={cancelText}
            variant="outline"
            size="sm"
            onClick={handleClose}
            disabled={isLoading}
          />
          <Button
            text={buttonText}
            loadingText="Deleting..."
            variant="danger"
            size="sm"
            onClick={handleConfirm}
            disabled={!isMatched}
            isLoading={isLoading}
          />
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-md bg-status-danger-subdued text-status-danger flex items-center justify-center shrink-0">
            <Trash2 size={18} />
          </div>
          <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
        </div>

        {requiresMatch && (
          <Input
            label={`Type "${confirmText}" to confirm`}
            placeholder={confirmText}
            value={typedValue}
            onChange={(e) => setTypedValue(e.target.value)}
            disabled={isLoading}
          />
        )}
      </div>
    </BaseModal>
  );
}
