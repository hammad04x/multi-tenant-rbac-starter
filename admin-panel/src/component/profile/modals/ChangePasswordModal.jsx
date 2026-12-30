import React, { useState } from "react";
import { CheckCircle, Lock, Mail, Phone } from "@/component/common/icons";
import { AnimatedTabs, BaseModal, Button, Input, OtpInput } from "@/component/common";
import {
  changeHotelPassword,
  sendPasswordChangeOtp,
  verifyPasswordChangeOtp,
} from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { useOtpCooldown } from "@/hooks/useOtpCooldown";
import { toast } from "@/lib/toast";

export default function ChangePasswordModal({ isOpen, admin, onClose }) {
  const { encryptPassword, updateUser } = useAuth();
  const modalKey = isOpen ? "open" : "closed";
  const [lastKey, setLastKey] = useState(modalKey);

  const [mode, setMode] = useState("old_password");
  const [currentPassword, setCurrentPassword] = useState("");
  const [channel, setChannel] = useState("email");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpVerificationId, setOtpVerificationId] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [saving, setSaving] = useState(false);
  const { secondsLeft, isCoolingDown, startCooldown, resetCooldown } = useOtpCooldown(60);

  if (modalKey !== lastKey) {
    setLastKey(modalKey);
    if (isOpen) {
      setMode(admin?.isPasswordChangeBlocked ? "otp" : "old_password");
      setCurrentPassword("");
      setChannel("email");
      setOtpSent(false);
      setOtp("");
      setOtpVerificationId(null);
      setNewPassword("");
      setConfirmPassword("");
      setError("");
      resetCooldown();
    }
  }

  const isOldPasswordBlocked = Boolean(admin?.isPasswordChangeBlocked);

  const handleSendOtp = async () => {
    if (isCoolingDown) return;
    setError("");
    setSendingOtp(true);
    try {
      const res = await sendPasswordChangeOtp({ channel });
      if (res?.error) {
        setError(res.error.message);
        toast.error({ title: "OTP Failed", description: res.error.message });
        return;
      }
      setOtpSent(true);
      setOtpVerificationId(null);
      setOtp("");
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

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      const msg = "Enter the 6-digit OTP";
      setError(msg);
      toast.error({ title: "Validation Error", description: msg });
      return;
    }

    setError("");
    setVerifyingOtp(true);
    try {
      const res = await verifyPasswordChangeOtp({ otp: otp.trim() });
      if (res?.error) {
        setError(res.error.message);
        toast.error({ title: "Verification Failed", description: res.error.message });
        return;
      }
      setOtpVerificationId(res.data.data.verificationId);
      toast.success({
        title: "OTP Verified",
        description: "Now enter your new password.",
      });
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === "otp" && !otpVerificationId) {
      await handleVerifyOtp(e);
      return;
    }

    if (mode === "old_password" && isOldPasswordBlocked) {
      const msg = "Old password option is blocked. Please update your password using OTP.";
      setError(msg);
      toast.error({ title: "Blocked", description: msg });
      return;
    }
    if (mode === "old_password" && !currentPassword) {
      const msg = "Current password is required";
      setError(msg);
      toast.error({ title: "Validation Error", description: msg });
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      const msg = "New password must be at least 6 characters";
      setError(msg);
      toast.error({ title: "Validation Error", description: msg });
      return;
    }
    if (mode === "old_password" && currentPassword === newPassword) {
      const msg = "New password must be different from your current password";
      setError(msg);
      toast.error({ title: "Validation Error", description: msg });
      return;
    }
    if (newPassword !== confirmPassword) {
      const msg = "Passwords do not match";
      setError(msg);
      toast.error({ title: "Validation Error", description: msg });
      return;
    }

    setError("");
    setSaving(true);
    try {
      const payload =
        mode === "old_password"
          ? {
              mode: "old_password",
              currentPassword: encryptPassword(currentPassword),
              newPassword: encryptPassword(newPassword),
            }
          : {
              mode: "otp",
              otpVerificationId,
              newPassword: encryptPassword(newPassword),
            };

      const res = await changeHotelPassword(payload);
      if (res?.error) {
        setError(res.error.message);
        toast.error({ title: "Update Failed", description: res.error.message });
        if (res.error.message?.toLowerCase().includes("blocked")) {
          updateUser({ ...admin, isPasswordChangeBlocked: true });
        }
        return;
      }

      updateUser({
        ...admin,
        isPasswordChangeBlocked: false,
        failedPasswordChangeAttempts: 0,
      });

      toast.success({
        title: "Password Updated",
        description: "Your password has been changed successfully.",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const showNewPasswordFields =
    (mode === "old_password" && !isOldPasswordBlocked) ||
    (mode === "otp" && Boolean(otpVerificationId));

  const isOldPasswordValid =
    !isOldPasswordBlocked &&
    Boolean(currentPassword) &&
    newPassword.length >= 6 &&
    currentPassword !== newPassword &&
    newPassword === confirmPassword;

  const isOtpStepValid = otpSent && /^\d{6}$/.test(otp.trim());
  const isOtpPasswordValid =
    Boolean(otpVerificationId) && newPassword.length >= 6 && newPassword === confirmPassword;

  const submitDisabled =
    mode === "old_password"
      ? !isOldPasswordValid
      : !otpVerificationId
        ? !isOtpStepValid
        : !isOtpPasswordValid;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Password"
      subtitle="Update your password using your current password or via OTP."
      disableClose={saving || sendingOtp || verifyingOtp}
      footer={
        <>
          <Button
            text="Cancel"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={saving || sendingOtp || verifyingOtp}
          />
          <Button
            type="submit"
            form="change-password-form"
            text={mode === "otp" && !otpVerificationId ? "Verify OTP" : "Update Password"}
            variant="primary"
            size="sm"
            isLoading={saving || verifyingOtp}
            disabled={submitDisabled}
          />
        </>
      }
    >
      <div className="space-y-4">
        <AnimatedTabs
          activeTab={mode}
          tabs={[
            { id: "old_password", label: "Old Password", icon: <Lock size={14} /> },
            { id: "otp", label: "Via OTP", icon: <Mail size={14} /> },
          ]}
          onChange={(nextMode) => {
            setMode(nextMode);
            setError("");
          }}
        />

        <form id="change-password-form" onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "old_password" ? (
            isOldPasswordBlocked ? (
              <div className="p-3 rounded-md border border-status-danger/30 bg-status-danger-subdued text-xs text-status-danger">
                Old password option is blocked after 5 failed attempts. Please switch to the{" "}
                <strong>Via OTP</strong> tab to reset your password and unlock this option.
              </div>
            ) : (
              <Input
                label="Current Password"
                type="password"
                required
                placeholder="Enter current password"
                startIcon={<Lock size={15} />}
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  if (error) setError("");
                }}
              />
            )
          ) : (
            <div className="space-y-3">
              {!otpVerificationId ? (
                <>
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
                        : "Send a 6-digit OTP to verify."}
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
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2 p-2.5 rounded-md border border-status-success/30 bg-status-success-subdued text-xs text-status-success font-medium">
                  <CheckCircle size={15} className="shrink-0" />
                  <span>OTP verified. Enter your new password below.</span>
                </div>
              )}
            </div>
          )}

          {showNewPasswordFields && (
            <>
              <Input
                label="New Password"
                type="password"
                required
                placeholder="Min. 6 characters"
                startIcon={<Lock size={15} />}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (error) setError("");
                }}
              />
              <Input
                label="Confirm New Password"
                type="password"
                required
                placeholder="Re-enter new password"
                startIcon={<Lock size={15} />}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (error) setError("");
                }}
              />
            </>
          )}

          {error && <p className="text-xs text-status-danger font-medium">{error}</p>}
        </form>
      </div>
    </BaseModal>
  );
}
