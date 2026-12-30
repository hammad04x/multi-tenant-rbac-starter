import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Building2, Lock, Mail, User, ArrowRight } from "@/component/common/icons";
import { Button, Card, Input } from "@/component/common";
import { signupSuperAdmin } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/lib/toast";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const router = useRouter();
  const { updateUser, encryptPassword } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      e.name = "Full name is required (min 2 characters)";
    }
    if (!form.email.trim() || !EMAIL_REGEX.test(form.email.trim())) {
      e.email = "Enter a valid email address";
    }
    if (!form.password || form.password.length < 6) {
      e.password = "Password must be at least 6 characters";
    }
    if (form.confirmPassword !== form.password) {
      e.confirmPassword = "Passwords do not match";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: encryptPassword(form.password),
      };

      const res = await signupSuperAdmin(payload);
      if (res?.error) {
        toast.error({
          title: "Signup Failed",
          description: res.error.message || "Could not create Super Admin account",
        });
        return;
      }

      const adminUser = res?.data?.data?.user;
      updateUser(adminUser);
      toast.success({
        title: "Account Created",
        description: `Welcome, ${adminUser?.name || "Super Admin"}`,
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
              Create Super Admin
            </h1>
            <p className="text-xs text-text-muted mt-0.5">
              Set up a new HotelSuite Super Admin account
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              required
              placeholder="Super Admin"
              startIcon={<User size={16} />}
              value={form.name}
              onChange={(e) => {
                setForm((p) => ({ ...p, name: e.target.value }));
                if (errors.name) setErrors((p) => ({ ...p, name: "" }));
              }}
              error={errors.name}
            />

            <Input
              label="Admin Email"
              type="email"
              required
              placeholder="superadmin@hotelsuite.com"
              startIcon={<Mail size={16} />}
              value={form.email}
              onChange={(e) => {
                setForm((p) => ({ ...p, email: e.target.value }));
                if (errors.email) setErrors((p) => ({ ...p, email: "" }));
              }}
              error={errors.email}
            />

            <Input
              label="Password"
              type="password"
              required
              placeholder="Minimum 6 characters"
              startIcon={<Lock size={16} />}
              value={form.password}
              onChange={(e) => {
                setForm((p) => ({ ...p, password: e.target.value }));
                if (errors.password) setErrors((p) => ({ ...p, password: "" }));
              }}
              error={errors.password}
            />

            <Input
              label="Confirm Password"
              type="password"
              required
              placeholder="Re-enter password"
              startIcon={<Lock size={16} />}
              value={form.confirmPassword}
              onChange={(e) => {
                setForm((p) => ({ ...p, confirmPassword: e.target.value }));
                if (errors.confirmPassword) setErrors((p) => ({ ...p, confirmPassword: "" }));
              }}
              error={errors.confirmPassword}
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                text="Create Account"
                loadingText="Creating..."
                isLoading={isLoading}
                disabled={
                  form.name.trim().length < 2 ||
                  !EMAIL_REGEX.test(form.email.trim()) ||
                  form.password.length < 6 ||
                  form.confirmPassword !== form.password
                }
                rightIcon={<ArrowRight size={16} />}
                className="w-full"
              />
            </div>
          </form>

          <div className="mt-5 pt-4 border-t border-border-subtle text-center text-xs text-text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand-primary hover:underline">
              Sign In
            </Link>
          </div>
      </Card>
    </div>
  );
}
