import React from "react";
import BaseModal from "./BaseModal";
import Button from "../buttons/Button";
import { LogOut } from "../icons";

export default function LogoutModal({ isOpen, onClose, onConfirm, isLoading = false }) {
  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Sign Out"
      disableClose={isLoading}
      footer={
        <>
          <Button
            text="Cancel"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
          />
          <Button
            text="Logout"
            loadingText="Logging out..."
            variant="danger"
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
          />
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-md bg-status-danger-subdued text-status-danger flex items-center justify-center shrink-0">
          <LogOut size={18} />
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">
          Are you sure you want to log out of the HotelSuite Super Admin panel?
        </p>
      </div>
    </BaseModal>
  );
}
