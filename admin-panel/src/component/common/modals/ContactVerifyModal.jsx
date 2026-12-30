import React, { useState } from "react";
import BaseModal from "./BaseModal";
import Button from "../buttons/Button";
import OtpInput from "../input/OtpInput";
import { useOtpCooldown } from "@/hooks/useOtpCooldown";
import { toast } from "@/lib/toast";

export default function ContactVerifyModal({
  isOpen,
  title,
  subtitle,
  onVerify,
  onResend,
  onClose,
}) {
  const modalKey = isOpen ? title : "closed";
  const [lastKey, setLastKey] = useState(modalKey);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { secondsLeft, isCoolingDown, startCooldown, resetCooldown } = useOtpCooldown(60);

  if (modalKey !== lastKey) {
    setLastKey(modalKey);
    if (isOpen) {
      setOtp("");
      setError("");
      startCooldown(60);
    } else {
      resetCooldown();
    }
  }

  const handleResend = async () => {
    if (isCoolingDown || !onResend) return;
    setLoading(true);
    try {
      const ok = await onResend(setError);
      if (ok) {
        startCooldown(60);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      const msg = "Enter the 6-digit verification code";
      setError(msg);
      toast.error({ title: "Validation Error", description: msg });
      return;
    }

    setError("");
    setLoading(true);
    try {
      await onVerify?.(otp.trim(), setError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      disableClose={loading}
      footer={
        <>
          <Button
            text="Cancel"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={loading}
          />
          <Button
            type="submit"
            form="simple-otp-verify-form"
            text="Verify"
            variant="primary"
            size="sm"
            isLoading={loading}
            disabled={!/^\d{6}$/.test(otp.trim())}
          />
        </>
      }
    >
      <form id="simple-otp-verify-form" onSubmit={handleSubmit} className="space-y-4">
        <OtpInput
          length={6}
          value={otp}
          onChange={(val) => {
            setOtp(val);
            if (error) setError("");
          }}
          error={error}
        />

        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-text-muted">Didn&apos;t receive the code?</span>
          <button
            type="button"
            onClick={handleResend}
            disabled={loading || isCoolingDown}
            className={`font-medium text-brand-primary ${
              isCoolingDown || loading
                ? "opacity-50 cursor-not-allowed"
                : "hover:underline cursor-pointer"
            }`}
          >
            {isCoolingDown ? `Resend in ${secondsLeft}s` : "Resend code"}
          </button>
        </div>
      </form>
    </BaseModal>
  );
}
