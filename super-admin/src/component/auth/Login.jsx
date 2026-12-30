import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Building2, Lock, Mail, ArrowRight } from "@/component/common/icons";
import { Button, Card, Input } from "@/component/common";
import { loginSuperAdmin } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/lib/toast";

export default function Login() {
  const router = useRouter();
  const { updateUser, encryptPassword } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address";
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
      const payload = {
        email: form.email.trim().toLowerCase(),
        password: encryptPassword(form.password),
      };

      const res = await loginSuperAdmin(payload);

      if (res?.error) {
        toast.error({
          title: "Login Failed",
          description: res.error.message || "Invalid email or password",
        });
        return;
      }

      const adminUser = res?.data?.data?.user;
      if (!adminUser) {
        toast.error({
          title: "Login Failed",
          description: "Unexpected response from server.",
        });
        return;
      }

      updateUser(adminUser);
      toast.success({
        title: "Welcome back",
        description: `Signed in as ${adminUser.name || adminUser.email}`,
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
              HotelSuite Super Admin
            </h1>
            <p className="text-xs text-text-muted mt-0.5">
              Sign in to manage hotels, users &amp; reports
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email"
              type="email"
              required
              placeholder="superadmin@hotelsuite.com"
              value={form.email}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, email: e.target.value }));
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              startIcon={<Mail size={16} />}
              error={errors.email}
            />

            <Input
              label="Password"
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

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                text="Sign In to Dashboard"
                loadingText="Signing in..."
                isLoading={isLoading}
                disabled={
                  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ||
                  form.password.length < 6
                }
                rightIcon={<ArrowRight size={16} />}
                className="w-full"
              />
            </div>

            <div className="mt-5 pt-4 border-t border-border-subtle text-center text-xs text-text-muted">
              New administrator?{" "}
              <Link href="/signup" className="font-semibold text-brand-primary hover:underline">
                Create Super Admin Account
              </Link>
            </div>
          </form>
      </Card>
    </div>
  );
}
