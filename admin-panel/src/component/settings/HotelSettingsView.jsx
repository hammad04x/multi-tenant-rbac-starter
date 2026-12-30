import React, { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Building2,
  CheckCircle,
  Edit,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Upload,
} from "@/component/common/icons";
import {
  Button,
  Card,
  ContactVerifyModal,
  DashboardSkeleton,
  ImagePreviewModal,
  Input,
  SectionHeading,
} from "@/component/common";
import {
  getHotelSettings,
  sendHotelContactCurrentOtp,
  sendHotelContactNewOtp,
  updateHotelSettings,
  uploadHotelLogo,
  verifyHotelContactCurrentOtp,
  verifyHotelContactNewOtp,
} from "@/lib/fetcher";
import { usePermission } from "@/hooks/usePermission";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/lib/toast";
import SettingsOtpModal from "./modals/SettingsOtpModal";

const LocationMapPicker = dynamic(() => import("@/component/common/map/LocationMapPicker"), {
  ssr: false,
  loading: () => (
    <div className="h-64 rounded-md border border-border-default bg-surface-subtle flex items-center justify-center text-xs text-text-muted">
      Loading interactive map...
    </div>
  ),
});

export default function HotelSettingsView() {
  const { admin } = useAuth();
  const { canRead, canUpdate } = usePermission("settings");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialData, setInitialData] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [otpModalOpen, setOtpModalOpen] = useState(false);

  const [emailState, setEmailState] = useState({
    mode: "locked",
    value: "",
    currentVerificationId: null,
    verificationId: null,
  });
  const [phoneState, setPhoneState] = useState({
    mode: "locked",
    value: "",
    currentVerificationId: null,
    verificationId: null,
  });
  const [contactModal, setContactModal] = useState({
    isOpen: false,
    type: "email",
    stage: "current",
  });
  const [busyContact, setBusyContact] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoPreviewOpen, setLogoPreviewOpen] = useState(false);
  const logoInputRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    logoUrl: "",
    address: "",
    landmark: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    latitude: null,
    longitude: null,
  });

  useEffect(() => {
    if (!canRead) return;
    let active = true;
    getHotelSettings().then((res) => {
      if (!active) return;
      if (!res?.error && res?.data?.data) {
        const h = res.data.data;
        const loaded = {
          name: h.name || "",
          slug: h.slug || "",
          logoUrl: h.logoUrl || "",
          phone: h.phone || "",
          email: h.email || "",
          address: h.address || "",
          landmark: h.landmark || "",
          city: h.city || "",
          state: h.state || "",
          country: h.country || "India",
          pincode: h.pincode || "",
          latitude: h.latitude ?? null,
          longitude: h.longitude ?? null,
        };
        setForm({
          name: loaded.name,
          slug: loaded.slug,
          logoUrl: loaded.logoUrl,
          address: loaded.address,
          landmark: loaded.landmark,
          city: loaded.city,
          state: loaded.state,
          country: loaded.country,
          pincode: loaded.pincode,
          latitude: loaded.latitude,
          longitude: loaded.longitude,
        });
        setEmailState({
          mode: "locked",
          value: loaded.email,
          currentVerificationId: null,
          verificationId: null,
        });
        setPhoneState({
          mode: "locked",
          value: loaded.phone,
          currentVerificationId: null,
          verificationId: null,
        });
        setInitialData(loaded);
      } else if (res?.error) {
        toast.error({ title: "Error", description: res.error.message });
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [canRead]);

  const handleLocationSelect = useCallback((loc) => {
    setForm((prev) => ({
      ...prev,
      latitude: loc.latitude,
      longitude: loc.longitude,
      ...(loc.address ? { address: loc.address } : {}),
      ...(loc.city ? { city: loc.city } : {}),
      ...(loc.state ? { state: loc.state } : {}),
      ...(loc.country ? { country: loc.country } : {}),
      ...(loc.pincode ? { pincode: loc.pincode } : {}),
    }));
  }, []);

  const performSave = async (payload, setModalError) => {
    setSaving(true);
    try {
      const res = await updateHotelSettings(payload);
      if (res?.error) {
        if (setModalError) setModalError(res.error.message);
        toast.error({ title: "Update Failed", description: res.error.message });
        return false;
      }

      const h = res.data.data;
      const updated = {
        name: h.name || "",
        slug: h.slug || "",
        logoUrl: h.logoUrl || "",
        phone: h.phone || "",
        email: h.email || "",
        address: h.address || "",
        landmark: h.landmark || "",
        city: h.city || "",
        state: h.state || "",
        country: h.country || "India",
        pincode: h.pincode || "",
        latitude: h.latitude ?? null,
        longitude: h.longitude ?? null,
      };
      setForm({
        name: updated.name,
        slug: updated.slug,
        logoUrl: updated.logoUrl,
        address: updated.address,
        landmark: updated.landmark,
        city: updated.city,
        state: updated.state,
        country: updated.country,
        pincode: updated.pincode,
        latitude: updated.latitude,
        longitude: updated.longitude,
      });
      setEmailState({
        mode: "locked",
        value: updated.email,
        currentVerificationId: null,
        verificationId: null,
      });
      setPhoneState({
        mode: "locked",
        value: updated.phone,
        currentVerificationId: null,
        verificationId: null,
      });
      setInitialData(updated);
      setPendingPayload(null);
      setOtpModalOpen(false);
      toast.success({
        title: "Settings Saved",
        description: "Hotel details have been updated.",
      });
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleEditContactClick = async (type) => {
    setBusyContact(type);
    try {
      const res = await sendHotelContactCurrentOtp({ type });
      if (res?.error) {
        toast.error({ title: "Failed", description: res.error.message });
        return;
      }

      const skipCurrent = Boolean(res?.data?.data?.skipCurrentVerification);
      if (skipCurrent) {
        if (type === "email") {
          setEmailState((p) => ({ ...p, mode: "unlocked", value: "" }));
        } else {
          setPhoneState((p) => ({ ...p, mode: "unlocked", value: "" }));
        }
        return;
      }

      toast.success({
        title: "Verification Code Sent",
        description:
          type === "email"
            ? `6-digit code sent to ${initialData?.email}`
            : `6-digit code logged to backend console for ${initialData?.phone}`,
      });
      setContactModal({ isOpen: true, type, stage: "current" });
    } finally {
      setBusyContact(null);
    }
  };

  const handleSendNewOtpClick = async (type) => {
    const isEmail = type === "email";
    const state = isEmail ? emailState : phoneState;
    const val = isEmail ? state.value.trim().toLowerCase() : state.value.trim();

    if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      toast.error({ title: "Invalid Email", description: "Enter a valid email address." });
      return;
    }
    if (!isEmail && !/^[6-9]\d{9}$/.test(val)) {
      toast.error({
        title: "Invalid Phone",
        description: "Enter a valid 10-digit Indian mobile number (starts with 6-9).",
      });
      return;
    }

    setBusyContact(type);
    try {
      const res = await sendHotelContactNewOtp({
        type,
        value: val,
        currentVerificationId: state.currentVerificationId,
      });
      if (res?.error) {
        toast.error({ title: "Failed", description: res.error.message });
        return;
      }

      toast.success({
        title: "Verification Code Sent",
        description: isEmail
          ? `6-digit code sent to ${val}`
          : `6-digit code logged to backend console for ${val}`,
      });
      setContactModal({ isOpen: true, type, stage: "new" });
    } finally {
      setBusyContact(null);
    }
  };

  const handleModalVerify = async (otp, setModalError) => {
    const { type, stage } = contactModal;
    const isEmail = type === "email";

    if (stage === "current") {
      const res = await verifyHotelContactCurrentOtp({ type, otp });
      if (res?.error) {
        setModalError(res.error.message);
        toast.error({ title: "Verification Failed", description: res.error.message });
        return;
      }

      const currentVerificationId = res?.data?.data?.currentVerificationId || null;
      if (isEmail) {
        setEmailState((p) => ({ ...p, mode: "unlocked", currentVerificationId }));
      } else {
        setPhoneState((p) => ({ ...p, mode: "unlocked", currentVerificationId }));
      }
      toast.success({
        title: "Verified",
        description: `Enter the new hotel ${isEmail ? "email" : "phone"} and click Verify.`,
      });
      setContactModal((p) => ({ ...p, isOpen: false }));
      return;
    }

    const state = isEmail ? emailState : phoneState;
    const val = isEmail ? state.value.trim().toLowerCase() : state.value.trim();
    const res = await verifyHotelContactNewOtp({ type, value: val, otp });
    if (res?.error) {
      setModalError(res.error.message);
      toast.error({ title: "Verification Failed", description: res.error.message });
      return;
    }

    const verificationId = res?.data?.data?.verificationId;
    if (isEmail) {
      setEmailState((p) => ({ ...p, mode: "verified", value: val, verificationId }));
    } else {
      setPhoneState((p) => ({ ...p, mode: "verified", value: val, verificationId }));
    }
    toast.success({
      title: `Hotel ${isEmail ? "Email" : "Phone"} Verified`,
      description: "Click Save Settings to apply this change.",
    });
    setContactModal((p) => ({ ...p, isOpen: false }));
  };

  const handleModalResend = async (setModalError) => {
    const { type, stage } = contactModal;
    const isEmail = type === "email";
    const state = isEmail ? emailState : phoneState;

    const res =
      stage === "current"
        ? await sendHotelContactCurrentOtp({ type })
        : await sendHotelContactNewOtp({
            type,
            value: isEmail ? state.value.trim().toLowerCase() : state.value.trim(),
            currentVerificationId: state.currentVerificationId,
          });

    if (res?.error) {
      setModalError(res.error.message);
      toast.error({ title: "Resend Failed", description: res.error.message });
      return false;
    }

    toast.success({
      title: "Code Resent",
      description: isEmail
        ? `6-digit code sent to ${stage === "current" ? initialData?.email : state.value}`
        : "6-digit code logged to backend console.",
    });
    return true;
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error({ title: "Invalid File", description: "Only JPG, PNG, and WEBP are allowed." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error({ title: "File Too Large", description: "Maximum logo size is 5 MB." });
      return;
    }

    const formData = new FormData();
    formData.append("logo", file);

    setUploadingLogo(true);
    try {
      const res = await uploadHotelLogo(formData);
      if (res?.error) {
        toast.error({ title: "Upload Failed", description: res.error.message });
        return;
      }
      const nextLogo = res?.data?.data?.logoUrl || "";
      setForm((p) => ({ ...p, logoUrl: nextLogo }));
      toast.success({ title: "Logo Updated", description: "Hotel logo uploaded to Cloudinary." });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      toast.error({
        title: "Invalid Pincode",
        description: "Enter a valid 6-digit Indian pincode.",
      });
      return;
    }

    const payload = {
      name: form.name.trim(),
      address: form.address.trim() || null,
      landmark: form.landmark.trim() || null,
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim() || "India",
      pincode: form.pincode.trim(),
      latitude: form.latitude,
      longitude: form.longitude,
      ...(emailState.mode === "verified" && emailState.verificationId
        ? { emailVerificationId: emailState.verificationId, newEmail: emailState.value }
        : {}),
      ...(phoneState.mode === "verified" && phoneState.verificationId
        ? { phoneVerificationId: phoneState.verificationId, newPhone: phoneState.value }
        : {}),
    };

    const locationChanged =
      !initialData ||
      (payload.address || "") !== (initialData.address || "") ||
      (payload.landmark || "") !== (initialData.landmark || "") ||
      payload.city !== initialData.city ||
      payload.state !== initialData.state ||
      payload.country !== initialData.country ||
      payload.pincode !== initialData.pincode ||
      payload.latitude !== initialData.latitude ||
      payload.longitude !== initialData.longitude;

    if (locationChanged) {
      setPendingPayload(payload);
      setOtpModalOpen(true);
      return;
    }

    await performSave(payload);
  };

  const isSettingsDirty =
    !initialData ||
    form.name.trim() !== (initialData.name || "").trim() ||
    form.address.trim() !== (initialData.address || "").trim() ||
    form.landmark.trim() !== (initialData.landmark || "").trim() ||
    form.city.trim() !== (initialData.city || "").trim() ||
    form.state.trim() !== (initialData.state || "").trim() ||
    (form.country.trim() || "India") !== (initialData.country || "India").trim() ||
    form.pincode.trim() !== (initialData.pincode || "").trim() ||
    form.latitude !== initialData.latitude ||
    form.longitude !== initialData.longitude ||
    (emailState.mode === "verified" && Boolean(emailState.verificationId)) ||
    (phoneState.mode === "verified" && Boolean(phoneState.verificationId));

  if (!canRead) {
    return (
      <Card className="p-8 text-center space-y-2">
        <ShieldCheck size={28} className="mx-auto text-text-muted" />
        <h2 className="text-base font-semibold text-text-primary">Access Restricted</h2>
        <p className="text-xs text-text-muted">
          You do not have permission to view hotel settings.
        </p>
      </Card>
    );
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  const trimmedEmail = emailState.value.trim().toLowerCase();
  const canVerifyEmail =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) &&
    trimmedEmail !== (initialData?.email || "").toLowerCase();

  const trimmedPhone = phoneState.value.trim();
  const canVerifyPhone =
    /^[6-9]\d{9}$/.test(trimmedPhone) && trimmedPhone !== (initialData?.phone || "");

  const modalTitle =
    contactModal.stage === "current"
      ? `Verify Current Hotel ${contactModal.type === "email" ? "Email" : "Phone"}`
      : `Verify New Hotel ${contactModal.type === "email" ? "Email" : "Phone"}`;

  const modalTarget =
    contactModal.stage === "current"
      ? contactModal.type === "email"
        ? initialData?.email
        : initialData?.phone
      : contactModal.type === "email"
        ? emailState.value
        : phoneState.value;

  const modalSubtitle =
    contactModal.type === "email"
      ? `Enter the 6-digit code sent to ${modalTarget}`
      : `Enter the 6-digit code logged for ${modalTarget}`;

  return (
    <div className="space-y-5 w-full min-w-0">
      <SectionHeading
        title="Hotel Settings"
        description="Manage your hotel's basic information, contact details, and exact map location."
      />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card className="space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
            <Building2 size={16} className="text-brand-primary" />
            <h2 className="text-sm font-semibold text-text-primary">Property Information</h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-md border border-border-subtle bg-surface-subtle">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => form.logoUrl && setLogoPreviewOpen(true)}
                disabled={!form.logoUrl}
                title={form.logoUrl ? "Click to preview logo" : undefined}
                className={`w-14 h-14 rounded-md bg-surface-elevated border border-border-default flex items-center justify-center shrink-0 overflow-hidden text-brand-primary ${
                  form.logoUrl ? "cursor-pointer hover:opacity-90 transition-opacity" : "cursor-default"
                }`}
              >
                {form.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.logoUrl}
                    alt={form.name || "Hotel Logo"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 size={22} />
                )}
              </button>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary">Hotel Logo</p>
                <p className="text-xs text-text-muted">
                  JPG, PNG, or WEBP up to 5 MB. Stored on Cloudinary.
                </p>
              </div>
            </div>

            {canUpdate && (
              <div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleLogoChange}
                />
                <Button
                  type="button"
                  text={form.logoUrl ? "Change Logo" : "Upload Logo"}
                  variant="outline"
                  size="sm"
                  leftIcon={<Upload size={14} />}
                  isLoading={uploadingLogo}
                  onClick={() => logoInputRef.current?.click()}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Hotel Name"
              required
              disabled={!canUpdate}
              startIcon={<Building2 size={15} />}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />

            <div className="space-y-1">
              <Input label="Hotel Slug (Read-only)" disabled value={form.slug} />
              <p className="text-[11px] text-text-muted">
                Hotel slug is permanent and cannot be modified.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-text-secondary">Hotel Email</label>
                {emailState.mode === "verified" && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-status-success">
                    <CheckCircle size={12} /> Verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <Input
                    type="email"
                    disabled={emailState.mode !== "unlocked"}
                    placeholder="contact@hotel.com"
                    startIcon={<Mail size={15} />}
                    value={emailState.value}
                    onChange={(e) => setEmailState((p) => ({ ...p, value: e.target.value }))}
                  />
                </div>
                {canUpdate &&
                  (emailState.mode === "unlocked" ? (
                    <Button
                      type="button"
                      text="Verify"
                      variant="primary"
                      size="sm"
                      disabled={!canVerifyEmail}
                      isLoading={busyContact === "email"}
                      onClick={() => handleSendNewOtpClick("email")}
                    />
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Edit hotel email"
                      isLoading={busyContact === "email"}
                      onClick={() => handleEditContactClick("email")}
                    >
                      <Edit size={15} />
                    </Button>
                  ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-text-secondary">Hotel Phone</label>
                {phoneState.mode === "verified" && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-status-success">
                    <CheckCircle size={12} /> Verified
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <Input
                    inputMode="numeric"
                    maxLength={10}
                    disabled={phoneState.mode !== "unlocked"}
                    placeholder="9876543210"
                    startIcon={<Phone size={15} />}
                    value={phoneState.value}
                    onChange={(e) =>
                      setPhoneState((p) => ({
                        ...p,
                        value: e.target.value.replace(/\D/g, "").slice(0, 10),
                      }))
                    }
                  />
                </div>
                {canUpdate &&
                  (phoneState.mode === "unlocked" ? (
                    <Button
                      type="button"
                      text="Verify"
                      variant="primary"
                      size="sm"
                      disabled={!canVerifyPhone}
                      isLoading={busyContact === "phone"}
                      onClick={() => handleSendNewOtpClick("phone")}
                    />
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Edit hotel phone"
                      isLoading={busyContact === "phone"}
                      onClick={() => handleEditContactClick("phone")}
                    >
                      <Edit size={15} />
                    </Button>
                  ))}
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
            <MapPin size={16} className="text-brand-primary" />
            <h2 className="text-sm font-semibold text-text-primary">Location & Address</h2>
          </div>

          {canUpdate && (
            <LocationMapPicker
              latitude={form.latitude}
              longitude={form.longitude}
              onLocationSelect={handleLocationSelect}
              mapHeightClass="h-64"
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Input
                label="Street Address"
                disabled={!canUpdate}
                placeholder="Street, area, building..."
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>

            <Input
              label="Landmark"
              disabled={!canUpdate}
              placeholder="Near Railway Station / Highway"
              value={form.landmark}
              onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
            />

            <Input
              label="City"
              required
              disabled={!canUpdate}
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            />

            <Input
              label="State"
              required
              disabled={!canUpdate}
              value={form.state}
              onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
            />

            <Input
              label="Pincode (6 Digits)"
              required
              inputMode="numeric"
              maxLength={6}
              disabled={!canUpdate}
              value={form.pincode}
              onChange={(e) =>
                setForm((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) }))
              }
            />
          </div>

          {canUpdate && (
            <div className="pt-4 border-t border-border-subtle flex justify-end">
              <Button
                type="submit"
                text="Save Settings"
                variant="primary"
                size="md"
                isLoading={saving}
                disabled={
                  !isSettingsDirty ||
                  form.name.trim().length < 2 ||
                  form.city.trim().length < 2 ||
                  form.state.trim().length < 2 ||
                  !/^\d{6}$/.test(form.pincode.trim())
                }
              />
            </div>
          )}
        </Card>
      </form>

      <SettingsOtpModal
        isOpen={otpModalOpen}
        admin={admin}
        saving={saving}
        onClose={() => setOtpModalOpen(false)}
        onConfirm={async (otp, setModalError) => {
          if (!pendingPayload) return;
          await performSave({ ...pendingPayload, otp }, setModalError);
        }}
      />

      <ContactVerifyModal
        isOpen={contactModal.isOpen}
        title={modalTitle}
        subtitle={modalSubtitle}
        onVerify={handleModalVerify}
        onResend={handleModalResend}
        onClose={() => setContactModal((p) => ({ ...p, isOpen: false }))}
      />

      <ImagePreviewModal
        isOpen={logoPreviewOpen}
        onClose={() => setLogoPreviewOpen(false)}
        src={form.logoUrl}
        alt={form.name || "Hotel Logo"}
        title={form.name || "Hotel Logo"}
        subtitle="Hotel Logo"
      />
    </div>
  );
}
