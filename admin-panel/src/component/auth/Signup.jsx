import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle,
  Lock,
  Mail,
  Phone,
  User,
  XCircle,
} from "@/component/common/icons";
import { Button, Card, Input } from "@/component/common";
import LocationMapPicker from "@/component/common/map/LocationMapPicker";
import { checkHotelSlug, signupHotelAdmin } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/lib/toast";

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PINCODE_REGEX = /^\d{6}$/;

const sanitizePhone = (val) => val.replace(/\D/g, "").slice(0, 10);
const toSlug = (val) =>
  val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const sanitizeSlugInput = (val) =>
  val
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");

export default function Signup() {
  const router = useRouter();
  const { updateUser, encryptPassword } = useAuth();

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [slugEdited, setSlugEdited] = useState(false);
  const [slugStatus, setSlugStatus] = useState("idle"); // "idle" | "checking" | "available" | "taken"

  const [form, setForm] = useState({
    // Step 1: Hotel Basic Info
    hotelName: "",
    slug: "",
    hotelPhone: "",
    hotelEmail: "",
    // Step 2: Hotel Location & Address
    address: "",
    landmark: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    latitude: null,
    longitude: null,
    // Step 3: Admin Account
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleLocationSelect = (loc) => {
    setForm((prev) => ({
      ...prev,
      latitude: loc.latitude ?? prev.latitude,
      longitude: loc.longitude ?? prev.longitude,
      address: loc.address || prev.address,
      landmark: loc.landmark || prev.landmark,
      city: loc.city || prev.city,
      state: loc.state || prev.state,
      country: loc.country || prev.country,
      pincode: loc.pincode ? loc.pincode.replace(/\D/g, "").slice(0, 6) : prev.pincode,
    }));
    setErrors((prev) => ({
      ...prev,
      city: "",
      state: "",
      pincode: "",
    }));
  };

  useEffect(() => {
    const clean = form.slug.trim().replace(/^-|-$/g, "");
    if (!clean || clean.length < 2) {
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setSlugStatus("checking");
      const res = await checkHotelSlug(clean);
      if (!active) return;

      if (!res?.error && res?.data?.data) {
        setSlugStatus(res.data.data.available ? "available" : "taken");
      } else {
        setSlugStatus("idle");
      }
    }, 500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.slug]);

  const validateStep1 = () => {
    const e = {};
    if (!form.hotelName.trim()) e.hotelName = "Hotel name is required";
    if (!form.slug.trim() || form.slug.trim().length < 2) {
      e.slug = "Hotel slug must be at least 2 characters";
    } else if (slugStatus !== "available") {
      e.slug = slugStatus === "taken" ? "This hotel slug is already taken" : "Please wait for slug availability check";
    }
    if (form.hotelPhone && !INDIAN_PHONE_REGEX.test(form.hotelPhone)) {
      e.hotelPhone = "Enter a valid 10-digit Indian mobile number (starts with 6-9)";
    }
    if (form.hotelEmail && !EMAIL_REGEX.test(form.hotelEmail.trim())) {
      e.hotelEmail = "Enter a valid hotel email";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e = {};
    if (!form.city.trim()) e.city = "Pick a location on the map to fill City";
    if (!form.state.trim()) e.state = "Pick a location on the map to fill State";
    if (!PINCODE_REGEX.test(form.pincode.trim())) {
      e.pincode = "Enter a valid 6-digit pincode";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep3 = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (form.phone && !INDIAN_PHONE_REGEX.test(form.phone)) {
      e.phone = "Enter a valid 10-digit Indian mobile number (starts with 6-9)";
    }
    if (!form.email.trim() || !EMAIL_REGEX.test(form.email.trim())) {
      e.email = "Valid email is required";
    }
    if (!form.password || form.password.length < 6) {
      e.password = "Password must be at least 6 characters";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setIsLoading(true);
    try {
      const payload = {
        ...form,
        email: form.email.trim().toLowerCase(),
        password: encryptPassword(form.password),
      };
      const res = await signupHotelAdmin(payload);
      if (res?.error) {
        toast.error({ title: "Signup Failed", description: res.error.message });
        return;
      }

      const staffUser = res?.data?.data?.user;
      updateUser(staffUser);
      toast.success({
        title: "Hotel Registered",
        description: `${form.hotelName} is ready! Welcome, ${staffUser?.name}.`,
      });
      await router.push("/admin/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 sm:p-6 bg-canvas-base">
      <Card
        padding="none"
        className={`w-full shadow-md border-t-4 border-t-brand-primary overflow-hidden ${
          step === 2 ? "max-w-6xl" : "max-w-xl"
        }`}
      >
        {/* Compact Clean Header */}
        <div className="px-6 py-4 border-b border-border-subtle flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-brand-primary text-text-inverted flex items-center justify-center shrink-0">
            <Building2 size={18} />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-semibold text-text-primary leading-tight">
              Register Your Hotel
            </h1>
            <p className="text-xs text-text-muted">
              Step {step} of 3:{" "}
              {step === 1
                ? "Hotel Basic Details"
                : step === 2
                  ? "Hotel Location & Address"
                  : "Create Admin Account"}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* STEP 1: BASIC HOTEL DETAILS */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Hotel Name"
                  required
                  placeholder="e.g. Grand Himalayan Resort"
                  startIcon={<Building2 size={15} />}
                  value={form.hotelName}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    const nextAutoSlug = toSlug(nextName);
                    setForm((p) => ({
                      ...p,
                      hotelName: nextName,
                      ...(!slugEdited ? { slug: nextAutoSlug } : {}),
                    }));
                    if (!slugEdited) {
                      setSlugStatus("idle");
                    }
                    if (errors.hotelName) setErrors((p) => ({ ...p, hotelName: "" }));
                  }}
                  error={errors.hotelName}
                />

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-medium text-text-secondary">
                      Hotel Slug <span className="text-status-danger">*</span>
                    </label>
                    {form.slug.trim().length >= 2 && slugStatus === "checking" && (
                      <span className="text-[11px] text-text-muted">Checking...</span>
                    )}
                    {form.slug.trim().length >= 2 && slugStatus === "available" && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-status-success">
                        <CheckCircle size={12} /> Available
                      </span>
                    )}
                    {form.slug.trim().length >= 2 && slugStatus === "taken" && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-status-danger">
                        <XCircle size={12} /> Already taken
                      </span>
                    )}
                  </div>
                  <Input
                    required
                    placeholder="grand-himalayan-resort"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlugStatus("idle");
                      setForm((p) => ({ ...p, slug: sanitizeSlugInput(e.target.value) }));
                      if (errors.slug) setErrors((p) => ({ ...p, slug: "" }));
                    }}
                    error={errors.slug}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Hotel Phone (10 Digits)"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  startIcon={<Phone size={15} />}
                  value={form.hotelPhone}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, hotelPhone: sanitizePhone(e.target.value) }));
                    if (errors.hotelPhone) setErrors((p) => ({ ...p, hotelPhone: "" }));
                  }}
                  error={errors.hotelPhone}
                />

                <Input
                  label="Hotel Email"
                  type="email"
                  placeholder="info@hotel.com"
                  startIcon={<Mail size={15} />}
                  value={form.hotelEmail}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, hotelEmail: e.target.value }));
                    if (errors.hotelEmail) setErrors((p) => ({ ...p, hotelEmail: "" }));
                  }}
                  error={errors.hotelEmail}
                />
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
                <Link href="/login" className="text-xs font-medium text-brand-primary hover:underline">
                  Already registered? Sign In
                </Link>
                <Button
                  type="button"
                  variant="primary"
                  text="Next: Hotel Location"
                  rightIcon={<ArrowRight size={15} />}
                  disabled={
                    !form.hotelName.trim() ||
                    form.slug.trim().length < 2 ||
                    slugStatus !== "available" ||
                    (Boolean(form.hotelPhone) && !INDIAN_PHONE_REGEX.test(form.hotelPhone)) ||
                    (Boolean(form.hotelEmail.trim()) && !EMAIL_REGEX.test(form.hotelEmail.trim()))
                  }
                  onClick={() => {
                    if (validateStep1()) setStep(2);
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 2: HOTEL LOCATION & ADDRESS */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-6">
                  <LocationMapPicker
                    latitude={form.latitude}
                    longitude={form.longitude}
                    onLocationSelect={handleLocationSelect}
                    mapHeightClass="h-64 lg:h-[320px]"
                  />
                </div>

                <div className="lg:col-span-6 space-y-3.5">
                  <Input
                    label="Full Address"
                    placeholder="Auto-filled from map or type street address"
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  />

                  <Input
                    label="Landmark"
                    placeholder="Near Mall Road / Highway"
                    value={form.landmark}
                    onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Input
                      label="City"
                      required
                      value={form.city}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                      error={errors.city}
                    />
                    <Input
                      label="State"
                      required
                      value={form.state}
                      onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                      error={errors.state}
                    />
                    <Input
                      label="Country"
                      required
                      value={form.country}
                      onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                    />
                    <Input
                      label="Pincode"
                      required
                      inputMode="numeric"
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                        }))
                      }
                      error={errors.pincode}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Latitude"
                      type="number"
                      step="any"
                      placeholder="Auto-filled from map"
                      value={form.latitude ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          latitude: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                    />
                    <Input
                      label="Longitude"
                      type="number"
                      step="any"
                      placeholder="Auto-filled from map"
                      value={form.longitude ?? ""}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          longitude: e.target.value ? Number(e.target.value) : null,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
                <Button
                  type="button"
                  variant="outline"
                  text="Back"
                  leftIcon={<ArrowLeft size={15} />}
                  onClick={() => setStep(1)}
                />
                <Button
                  type="button"
                  variant="primary"
                  text="Next: Admin Account"
                  rightIcon={<ArrowRight size={15} />}
                  disabled={
                    form.city.trim().length < 2 ||
                    form.state.trim().length < 2 ||
                    !/^\d{6}$/.test(form.pincode.trim())
                  }
                  onClick={() => {
                    if (validateStep2()) setStep(3);
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 3: CREATE ADMIN ACCOUNT */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Admin Full Name"
                  required
                  placeholder="John Doe"
                  startIcon={<User size={15} />}
                  value={form.name}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, name: e.target.value }));
                    if (errors.name) setErrors((p) => ({ ...p, name: "" }));
                  }}
                  error={errors.name}
                />
                <Input
                  label="Admin Mobile (10 Digits)"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  startIcon={<Phone size={15} />}
                  value={form.phone}
                  onChange={(e) => {
                    setForm((p) => ({ ...p, phone: sanitizePhone(e.target.value) }));
                    if (errors.phone) setErrors((p) => ({ ...p, phone: "" }));
                  }}
                  error={errors.phone}
                />
              </div>

              <Input
                label="Login Email"
                type="email"
                required
                placeholder="owner@yourhotel.com"
                startIcon={<Mail size={15} />}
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
                startIcon={<Lock size={15} />}
                value={form.password}
                onChange={(e) => {
                  setForm((p) => ({ ...p, password: e.target.value }));
                  if (errors.password) setErrors((p) => ({ ...p, password: "" }));
                }}
                error={errors.password}
              />

              <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                <Button
                  type="button"
                  variant="outline"
                  text="Back"
                  leftIcon={<ArrowLeft size={15} />}
                  onClick={() => setStep(2)}
                />
                <Button
                  type="submit"
                  variant="primary"
                  text="Create Hotel & Sign In"
                  loadingText="Creating..."
                  isLoading={isLoading}
                  disabled={
                    form.name.trim().length < 2 ||
                    !EMAIL_REGEX.test(form.email.trim()) ||
                    form.password.length < 6 ||
                    (Boolean(form.phone) && !INDIAN_PHONE_REGEX.test(form.phone))
                  }
                  rightIcon={<ArrowRight size={15} />}
                />
              </div>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}
