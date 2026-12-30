import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Building2, Lock, Mail, ArrowRight } from "@/component/common/icons";
import { Button, Card, Input } from "@/component/common";
import { loginHotelAdmin } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/lib/toast";

export default function Login() {
  const router = useRouter();
  const { updateUser, encryptPassword } = useAuth();

  const [form, setForm] = useState({
    identifier: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const isValidEmailOrPhone = (val) => {
    const trimmed = val.trim();
    return /^[6-9]\d{9}$/.test(trimmed) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.identifier.trim()) {
      newErrors.identifier = "Email or mobile number is required";
    } else if (!isValidEmailOrPhone(form.identifier)) {
      newErrors.identifier = "Enter a valid email or 10-digit mobile number";
    }
    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const raw = form.identifier.trim();
      const identifier = /^[6-9]\d{9}$/.test(raw) ? raw : raw.toLowerCase();
      const payload = {
        identifier,
        password: encryptPassword(form.password),
      };

      const res = await loginHotelAdmin(payload);

      if (res?.error) {
        toast.error({
          title: "Login Failed",
          description: res.error.message || "Invalid email or password",
        });
        return;
      }

      const staffUser = res?.data?.data?.user;
      if (!staffUser) {
        toast.error({ title: "Login Failed", description: "Unexpected response from server." });
        return;
      }

      updateUser(staffUser);
      toast.success({
        title: "Welcome back",
        description: `Signed in as ${staffUser.name} (${staffUser.role?.roleName || "Staff"})`,
      });
      await router.push("/admin/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 bg-canvas-base">
      <Card padding="lg" className="w-full max-w-md shadow-md border-t-4 border-t-brand-primary">
        <div className="flex items-center gap-3 pb-5 mb-5 border-b border-border-subtle">
          <div className="w-10 h-10 rounded-md bg-brand-primary text-text-inverted flex items-center justify-center shrink-0">
            <Building2 size={20} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-text-primary leading-tight">
              HotelSuite Admin Panel
            </h1>
            <p className="text-xs text-text-muted mt-0.5">
              Sign in to manage rooms, bookings &amp; staff
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email or Mobile Number"
              type="text"
              required
              placeholder="manager@hotelsuite.com or 9876543210"
              value={form.identifier}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, identifier: e.target.value }));
                if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: "" }));
              }}
              startIcon={<Mail size={16} />}
              error={errors.identifier}
            />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-text-secondary">
                  Password <span className="text-status-danger">*</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-brand-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                type="password"
                required
                placeholder="Enter your password"
                value={form.password}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, password: e.target.value }));
                  if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                }}
                startIcon={<Lock size={16} />}
                error={errors.password}
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                text="Sign In to Dashboard"
                loadingText="Signing in..."
                isLoading={isLoading}
                disabled={
                  !isValidEmailOrPhone(form.identifier) || form.password.length < 6
                }
                rightIcon={<ArrowRight size={16} />}
                className="w-full"
              />
            </div>
          </form>

          <div className="mt-5 pt-4 border-t border-border-subtle text-center text-xs text-text-muted">
            New property?{" "}
            <Link href="/signup" className="font-semibold text-brand-primary hover:underline">
              Register your hotel
            </Link>
          </div>
      </Card>
    </div>
  );
}
