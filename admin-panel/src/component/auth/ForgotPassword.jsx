import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, CheckCircle, Lock, Mail } from "@/component/common/icons";
import { Button, Card, Input, OtpInput } from "@/component/common";
import { forgotHotelPassword, resetHotelPassword, verifyResetOtp } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { useOtpCooldown } from "@/hooks/useOtpCooldown";
import { toast } from "@/lib/toast";

const isValidIdentifier = (val) => {
  const trimmed = val.trim();
  return /^[6-9]\d{9}$/.test(trimmed) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
};

export default function ForgotPassword() {
  const router = useRouter();
  const { encryptPassword } = useAuth();

  const [step, setStep] = useState(1); // 1: identifier, 2: verify OTP, 3: new password
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationId, setVerificationId] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { secondsLeft, isCoolingDown, startCooldown } = useOtpCooldown(60);

  const normalizedIdentifier = () => {
    const raw = identifier.trim();
    return /^[6-9]\d{9}$/.test(raw) ? raw : raw.toLowerCase();
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault?.();
    if (isCoolingDown) return;
    if (!isValidIdentifier(identifier)) {
      setErrors({ identifier: "Enter a valid email or 10-digit mobile number" });
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const res = await forgotHotelPassword({ identifier: normalizedIdentifier() });
      if (res?.error) {
        toast.error({ title: "Request Failed", description: res.error.message });
        return;
      }

      startCooldown(60);
      toast.success({
        title: "Reset Code Sent",
        description: "Check your registered email for the 6-digit verification code.",
      });
      setOtp("");
      setVerificationId(null);
      setStep(2);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp.trim())) {
      setErrors({ otp: "Enter the 6-digit code sent to your email" });
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const res = await verifyResetOtp({
        identifier: normalizedIdentifier(),
        otp: otp.trim(),
      });
      if (res?.error) {
        setErrors({ otp: res.error.message });
        toast.error({ title: "Verification Failed", description: res.error.message });
        return;
      }

      setVerificationId(res.data.data.verificationId);
      toast.success({
        title: "OTP Verified",
        description: "Now set your new password.",
      });
      setStep(3);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!newPassword || newPassword.length < 6) {
      nextErrors.newPassword = "Password must be at least 6 characters";
    }
    if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    try {
      const res = await resetHotelPassword({
        identifier: normalizedIdentifier(),
        verificationId,
        newPassword: encryptPassword(newPassword),
      });

      if (res?.error) {
        toast.error({ title: "Reset Failed", description: res.error.message });
        return;
      }

      toast.success({
        title: "Password Reset",
        description: "Your password has been updated. Please sign in.",
      });
      await router.push("/login");
    } finally {
      setIsLoading(false);
    }
  };

  const canSendOtp = isValidIdentifier(identifier);
  const canVerifyOtp = /^\d{6}$/.test(otp.trim());
  const canResetPassword =
    Boolean(verificationId) && newPassword.length >= 6 && newPassword === confirmPassword;

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 bg-canvas-base">
      <Card padding="lg" className="w-full max-w-md shadow-md border-t-4 border-t-brand-primary">
        <div className="flex items-center gap-3 pb-5 mb-5 border-b border-border-subtle">
          <div className="w-10 h-10 rounded-md bg-brand-primary text-text-inverted flex items-center justify-center shrink-0">
            <Building2 size={20} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-text-primary leading-tight">
              {step === 1
                ? "Forgot Password"
                : step === 2
                  ? "Verify OTP"
                  : "Set New Password"}
            </h1>
            <p className="text-xs text-text-muted mt-0.5">
              {step === 1
                ? "Enter your email or mobile number to receive a reset code"
                : step === 2
                  ? "Enter the 6-digit code sent to your registered email"
                  : "Create a strong new password for your account"}
            </p>
          </div>
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <Input
              label="Email or Mobile Number"
              type="text"
              required
              placeholder="manager@hotelsuite.com or 9876543210"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errors.identifier) setErrors((p) => ({ ...p, identifier: "" }));
              }}
              startIcon={<Mail size={16} />}
              error={errors.identifier}
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                text="Send Reset Code"
                loadingText="Sending..."
                isLoading={isLoading}
                disabled={!canSendOtp}
                rightIcon={<ArrowRight size={16} />}
                className="w-full"
              />
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-medium text-text-secondary">
                  6-Digit Verification Code <span className="text-status-danger">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isCoolingDown || isLoading}
                  className={`text-xs font-medium text-brand-primary ${
                    isCoolingDown || isLoading
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:underline cursor-pointer"
                  }`}
                >
                  {isCoolingDown ? `Resend in ${secondsLeft}s` : "Resend code"}
                </button>
              </div>
              <OtpInput
                length={6}
                value={otp}
                onChange={(val) => {
                  setOtp(val);
                  if (errors.otp) setErrors((p) => ({ ...p, otp: "" }));
                }}
                error={errors.otp}
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                text="Back"
                leftIcon={<ArrowLeft size={16} />}
                onClick={() => setStep(1)}
                disabled={isLoading}
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                text="Verify OTP"
                loadingText="Verifying..."
                isLoading={isLoading}
                disabled={!canVerifyOtp}
                rightIcon={<ArrowRight size={16} />}
                className="flex-1"
              />
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="flex items-center gap-2 p-2.5 rounded-md border border-status-success/30 bg-status-success-subdued text-xs text-status-success font-medium">
              <CheckCircle size={15} className="shrink-0" />
              <span>OTP verified. Set your new password below.</span>
            </div>

            <Input
              label="New Password"
              type="password"
              required
              placeholder="Min. 6 characters"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (errors.newPassword) setErrors((p) => ({ ...p, newPassword: "" }));
              }}
              startIcon={<Lock size={16} />}
              error={errors.newPassword}
            />

            <Input
              label="Confirm Password"
              type="password"
              required
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: "" }));
              }}
              startIcon={<Lock size={16} />}
              error={errors.confirmPassword}
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                text="Reset Password"
                loadingText="Resetting..."
                isLoading={isLoading}
                disabled={!canResetPassword}
                rightIcon={<ArrowRight size={16} />}
                className="w-full"
              />
            </div>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-border-subtle text-center text-xs text-text-muted">
          Remembered your password?{" "}
          <Link href="/login" className="font-semibold text-brand-primary hover:underline">
            Back to Sign In
          </Link>
        </div>
      </Card>
    </div>
  );
}
