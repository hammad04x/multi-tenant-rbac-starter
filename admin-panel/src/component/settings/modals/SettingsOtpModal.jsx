import React, { useState } from "react";
import { Mail, Phone } from "@/component/common/icons";
import { BaseModal, Button, OtpInput } from "@/component/common";
import { sendHotelSettingsOtp } from "@/lib/fetcher";
import { useOtpCooldown } from "@/hooks/useOtpCooldown";
import { toast } from "@/lib/toast";

export default function SettingsOtpModal({
  isOpen,
  admin,
  saving = false,
  onClose,
  onConfirm,
}) {
  const modalKey = isOpen ? "open" : "closed";
  const [lastKey, setLastKey] = useState(modalKey);
  const [channel, setChannel] = useState("email");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const { secondsLeft, isCoolingDown, startCooldown, resetCooldown } = useOtpCooldown(60);

  if (modalKey !== lastKey) {
    setLastKey(modalKey);
    if (isOpen) {
      setChannel("email");
      setOtpSent(false);
      setOtp("");
      setError("");
      resetCooldown();
    }
  }

  const handleSendOtp = async () => {
    if (isCoolingDown) return;
    setError("");
    setSendingOtp(true);
    try {
      const res = await sendHotelSettingsOtp({ channel });
      if (res?.error) {
        setError(res.error.message);
        toast.error({ title: "OTP Failed", description: res.error.message });
        return;
      }
      setOtpSent(true);
      startCooldown(60);
      toast.success({
        title: "OTP Sent",
        description:
          channel === "email"
            ? `6-digit verification code sent to ${admin?.email}`
            : `6-digit verification code logged to backend console for ${admin?.phone}`,
      });
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Enter the 6-digit OTP");
      return;
    }
    setError("");
    await onConfirm?.(otp.trim(), setError);
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Verify Hotel Settings Update"
      subtitle="Email, phone, and location changes require a 6-digit OTP verification."
      disableClose={saving || sendingOtp}
      footer={
        <>
          <Button
            text="Cancel"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={saving || sendingOtp}
          />
          <Button
            type="submit"
            form="hotel-settings-otp-form"
            text="Verify & Save Settings"
            variant="primary"
            size="sm"
            isLoading={saving}
            disabled={!otpSent || !/^\d{6}$/.test(otp.trim())}
          />
        </>
      }
    >
      <form id="hotel-settings-otp-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setChannel("email");
              setOtpSent(false);
              setOtp("");
              setError("");
            }}
            className={`flex items-center gap-2 p-2.5 rounded-md border text-left text-xs transition cursor-pointer ${
              channel === "email"
                ? "border-brand-primary bg-brand-primary-subdued text-brand-primary font-medium"
                : "border-border-default bg-surface-elevated text-text-secondary hover:bg-surface-subtle"
            }`}
          >
            <Mail size={14} className="shrink-0" />
            <span className="truncate">{admin?.email}</span>
          </button>

          <button
            type="button"
            disabled={!admin?.phone}
            onClick={() => {
              setChannel("phone");
              setOtpSent(false);
              setOtp("");
              setError("");
            }}
            className={`flex items-center gap-2 p-2.5 rounded-md border text-left text-xs transition ${
              !admin?.phone
                ? "border-border-subtle bg-surface-subtle text-text-muted opacity-50 cursor-not-allowed"
                : channel === "phone"
                  ? "border-brand-primary bg-brand-primary-subdued text-brand-primary font-medium cursor-pointer"
                  : "border-border-default bg-surface-elevated text-text-secondary hover:bg-surface-subtle cursor-pointer"
            }`}
          >
            <Phone size={14} className="shrink-0" />
            <span className="truncate">{admin?.phone || "No mobile linked"}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-text-muted">
            {otpSent
              ? channel === "email"
                ? "Code sent to your email."
                : "Code logged to backend console."
              : "Choose a channel and send a 6-digit OTP."}
          </span>
          <Button
            type="button"
            text={
              isCoolingDown
                ? `Resend in ${secondsLeft}s`
                : otpSent
                  ? "Resend OTP"
                  : "Send OTP"
            }
            variant="outline"
            size="xs"
            isLoading={sendingOtp}
            disabled={isCoolingDown}
            onClick={handleSendOtp}
          />
        </div>

        {otpSent && (
          <div className="space-y-1">
            <label className="block text-xs font-medium text-text-secondary">
              6-Digit Verification Code <span className="text-status-danger">*</span>
            </label>
            <OtpInput
              length={6}
              value={otp}
              onChange={(val) => {
                setOtp(val);
                if (error) setError("");
              }}
              error={error}
            />
          </div>
        )}

        {!otpSent && error && <p className="text-xs text-status-danger font-medium">{error}</p>}
      </form>
    </BaseModal>
  );
}
