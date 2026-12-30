import React, { useRef, useState } from "react";
import {
  Building2,
  CheckCircle,
  Edit,
  History,
  Lock,
  Mail,
  Monitor,
  Phone,
  Shield,
  Upload,
  User,
} from "@/component/common/icons";
import {
  AnimatedTabs,
  Badge,
  Button,
  Card,
  ContactVerifyModal,
  ImagePreviewModal,
  Input,
  SectionHeading,
} from "@/component/common";
import { useAuth } from "@/context/AuthContext";
import {
  sendCurrentContactOtp,
  sendNewContactOtp,
  updateHotelProfile,
  uploadHotelAvatar,
  verifyCurrentContactOtp,
  verifyNewContactOtp,
} from "@/lib/fetcher";
import { toast } from "@/lib/toast";
import ChangePasswordModal from "./modals/ChangePasswordModal";
import ActiveSessionsTab from "./tabs/ActiveSessionsTab";
import MyLoginHistoryTab from "./tabs/MyLoginHistoryTab";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("") || "HA";

function ProfileDetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5 min-w-0">
      {Icon && <Icon size={15} className="text-text-muted mt-0.5 shrink-0" />}
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs text-text-muted">{label}</p>
        <p className="text-sm font-medium text-text-primary break-words">{value || "—"}</p>
      </div>
    </div>
  );
}

export default function ProfileView() {
  const { admin, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: admin?.name || "",
    department: admin?.department || "",
    designation: admin?.designation || "",
    shift: admin?.shift || "",
  });

  // Inline contact edit states: "locked" | "unlocked" | "verified"
  const [emailState, setEmailState] = useState({
    mode: "locked",
    value: admin?.email || "",
    currentVerificationId: null,
    verificationId: null,
  });
  const [phoneState, setPhoneState] = useState({
    mode: "locked",
    value: admin?.phone || "",
    currentVerificationId: null,
    verificationId: null,
  });

  const [otpModal, setOtpModal] = useState({
    isOpen: false,
    type: "email",
    stage: "current", // "current" | "new"
  });
  const [busyContact, setBusyContact] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const avatarInputRef = useRef(null);

  if (!admin) return null;

  const startEditing = () => {
    setForm({
      name: admin.name || "",
      department: admin.department || "",
      designation: admin.designation || "",
      shift: admin.shift || "",
    });
    setEmailState({
      mode: "locked",
      value: admin.email || "",
      currentVerificationId: null,
      verificationId: null,
    });
    setPhoneState({
      mode: "locked",
      value: admin.phone || "",
      currentVerificationId: null,
      verificationId: null,
    });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error({ title: "Invalid Name", description: "Full name must be at least 2 characters." });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        department: form.department.trim() || null,
        designation: form.designation.trim() || null,
        shift: form.shift.trim() || null,
        ...(emailState.mode === "verified" && emailState.verificationId
          ? { emailVerificationId: emailState.verificationId, newEmail: emailState.value }
          : {}),
        ...(phoneState.mode === "verified" && phoneState.verificationId
          ? { phoneVerificationId: phoneState.verificationId, newPhone: phoneState.value }
          : {}),
      };

      const res = await updateHotelProfile(payload);
      if (res?.error) {
        toast.error({ title: "Update Failed", description: res.error.message });
        return;
      }

      updateUser(res.data.data);
      setIsEditing(false);
      toast.success({
        title: "Profile Saved",
        description: "Your profile changes have been saved.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEditContactClick = async (type) => {
    setBusyContact(type);
    try {
      const res = await sendCurrentContactOtp({ type });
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
            ? `6-digit code sent to ${admin.email}`
            : `6-digit code logged to backend console for ${admin.phone}`,
      });
      setOtpModal({ isOpen: true, type, stage: "current" });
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
        title: "Invalid Mobile",
        description: "Enter a valid 10-digit Indian mobile number (starts with 6-9).",
      });
      return;
    }

    setBusyContact(type);
    try {
      const res = await sendNewContactOtp({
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
      setOtpModal({ isOpen: true, type, stage: "new" });
    } finally {
      setBusyContact(null);
    }
  };

  const handleModalVerify = async (otp, setModalError) => {
    const { type, stage } = otpModal;
    const isEmail = type === "email";

    if (stage === "current") {
      const res = await verifyCurrentContactOtp({ type, otp });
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
        description: `You can now enter your new ${isEmail ? "email" : "mobile number"} and click Verify.`,
      });
      setOtpModal((p) => ({ ...p, isOpen: false }));
      return;
    }

    const state = isEmail ? emailState : phoneState;
    const val = isEmail ? state.value.trim().toLowerCase() : state.value.trim();
    const res = await verifyNewContactOtp({ type, value: val, otp });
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
      title: `${isEmail ? "Email" : "Mobile"} Verified`,
      description: "Click Save Changes to update your profile.",
    });
    setOtpModal((p) => ({ ...p, isOpen: false }));
  };

  const handleModalResend = async (setModalError) => {
    const { type, stage } = otpModal;
    const isEmail = type === "email";
    const state = isEmail ? emailState : phoneState;

    const res =
      stage === "current"
        ? await sendCurrentContactOtp({ type })
        : await sendNewContactOtp({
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
        ? `6-digit code sent to ${stage === "current" ? admin.email : state.value}`
        : "6-digit code logged to backend console.",
    });
    return true;
  };

  const trimmedEmail = emailState.value.trim().toLowerCase();
  const canVerifyEmail =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) &&
    trimmedEmail !== (admin.email || "").toLowerCase();

  const trimmedPhone = phoneState.value.trim();
  const canVerifyPhone =
    /^[6-9]\d{9}$/.test(trimmedPhone) && trimmedPhone !== (admin.phone || "");

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error({ title: "Invalid File", description: "Only JPG, PNG, and WEBP are allowed." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error({ title: "File Too Large", description: "Maximum image size is 5 MB." });
      return;
    }

    const formData = new FormData();
    formData.append("avatar", file);

    setUploadingAvatar(true);
    try {
      const res = await uploadHotelAvatar(formData);
      if (res?.error) {
        toast.error({ title: "Upload Failed", description: res.error.message });
        return;
      }
      updateUser(res.data.data);
      toast.success({ title: "Photo Updated", description: "Profile picture uploaded." });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const isProfileDirty =
    form.name.trim() !== (admin.name || "").trim() ||
    form.department.trim() !== (admin.department || "").trim() ||
    form.designation.trim() !== (admin.designation || "").trim() ||
    form.shift.trim() !== (admin.shift || "").trim() ||
    (emailState.mode === "verified" && Boolean(emailState.verificationId)) ||
    (phoneState.mode === "verified" && Boolean(phoneState.verificationId));

  const modalTitle =
    otpModal.stage === "current"
      ? `Verify Current ${otpModal.type === "email" ? "Email" : "Mobile"}`
      : `Verify New ${otpModal.type === "email" ? "Email" : "Mobile"}`;

  const modalTarget =
    otpModal.stage === "current"
      ? otpModal.type === "email"
        ? admin.email
        : admin.phone
      : otpModal.type === "email"
        ? emailState.value
        : phoneState.value;

  const modalSubtitle =
    otpModal.type === "email"
      ? `Enter the 6-digit code sent to ${modalTarget}`
      : `Enter the 6-digit code logged for ${modalTarget}`;

  return (
    <div className="space-y-5 w-full min-w-0">
      <SectionHeading
        title="My Profile"
        description="View your account details, manage active device sessions, and review login history."
        action={
          activeTab === "profile" ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                text="Change Password"
                variant="outline"
                size="sm"
                leftIcon={<Lock size={14} />}
                onClick={() => setPasswordModalOpen(true)}
              />
              {!isEditing && (
                <Button
                  text="Edit Profile"
                  variant="primary"
                  size="sm"
                  leftIcon={<Edit size={14} />}
                  onClick={startEditing}
                />
              )}
            </div>
          ) : null
        }
      />

      <Card padding="sm">
        <AnimatedTabs
          activeTab={activeTab}
          tabs={[
            { id: "profile", label: "Profile Details", icon: <User size={15} /> },
            { id: "sessions", label: "Active Sessions", icon: <Monitor size={15} /> },
            { id: "history", label: "Login History", icon: <History size={15} /> },
          ]}
          onChange={(next) => {
            setActiveTab(next);
            if (next !== "profile") setIsEditing(false);
          }}
        />
      </Card>

      {activeTab === "profile" && (
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border-subtle">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => admin.avatarUrl && setPreviewOpen(true)}
              disabled={!admin.avatarUrl}
              title={admin.avatarUrl ? "Click to preview photo" : undefined}
              className={`w-14 h-14 rounded-md bg-brand-primary text-text-inverted font-semibold text-base flex items-center justify-center shrink-0 overflow-hidden border border-border-subtle ${
                admin.avatarUrl ? "cursor-pointer hover:opacity-90 transition-opacity" : "cursor-default"
              }`}
            >
              {admin.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={admin.avatarUrl}
                  alt={admin.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(admin.name)
              )}
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-text-primary truncate">{admin.name}</h2>
                <Badge status="Active" />
              </div>
              <p className="text-xs text-text-muted truncate">
                {admin.role?.roleName || "Staff"}
                {admin.employeeCode ? ` • ${admin.employeeCode}` : ""}
              </p>
            </div>
          </div>

          <div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <Button
              type="button"
              text={admin.avatarUrl ? "Change Photo" : "Upload Photo"}
              variant="outline"
              size="sm"
              leftIcon={<Upload size={14} />}
              isLoading={uploadingAvatar}
              onClick={() => avatarInputRef.current?.click()}
            />
          </div>
        </div>

        {!isEditing ? (
          <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5">
            <ProfileDetailItem icon={User} label="Full Name" value={admin.name} />
            <ProfileDetailItem icon={Mail} label="Email Address" value={admin.email} />
            <ProfileDetailItem icon={Phone} label="Mobile Number" value={admin.phone} />
            <ProfileDetailItem
              icon={Building2}
              label="Hotel"
              value={admin.hotel ? `${admin.hotel.name} (${admin.hotel.city})` : "—"}
            />
            <ProfileDetailItem icon={Shield} label="Role" value={admin.role?.roleName} />
            <ProfileDetailItem icon={Shield} label="Employee Code" value={admin.employeeCode} />
            <ProfileDetailItem icon={Building2} label="Department" value={admin.department} />
            <ProfileDetailItem icon={User} label="Designation" value={admin.designation} />
            <ProfileDetailItem icon={User} label="Shift" value={admin.shift} />
          </div>
        ) : (
          <form onSubmit={handleSaveProfile} className="pt-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                startIcon={<User size={15} />}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />

              <Input
                label="Department"
                placeholder="Front Desk / Management"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              />

              <Input
                label="Designation"
                placeholder="Manager / Cashier"
                value={form.designation}
                onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
              />

              <Input
                label="Shift"
                type="select"
                value={form.shift}
                onChange={(e) => setForm((p) => ({ ...p, shift: e.target.value }))}
                options={[
                  { value: "", label: "Select Shift" },
                  { value: "Morning", label: "Morning" },
                  { value: "Evening", label: "Evening" },
                  { value: "Night", label: "Night" },
                ]}
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-text-secondary">Email Address</label>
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
                      placeholder="Enter new email"
                      startIcon={<Mail size={15} />}
                      value={emailState.value}
                      onChange={(e) => setEmailState((p) => ({ ...p, value: e.target.value }))}
                    />
                  </div>
                  {emailState.mode === "unlocked" ? (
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
                      aria-label="Edit email address"
                      isLoading={busyContact === "email"}
                      onClick={() => handleEditContactClick("email")}
                    >
                      <Edit size={15} />
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-text-secondary">Mobile Number</label>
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
                      placeholder={phoneState.mode === "unlocked" ? "9876543210" : "Not linked"}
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
                  {phoneState.mode === "unlocked" ? (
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
                      aria-label="Edit mobile number"
                      isLoading={busyContact === "phone"}
                      onClick={() => handleEditContactClick("phone")}
                    >
                      <Edit size={15} />
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border-subtle flex items-center justify-end gap-2.5">
              <Button
                type="button"
                text="Cancel"
                variant="outline"
                size="sm"
                onClick={cancelEditing}
                disabled={saving}
              />
              <Button
                type="submit"
                text="Save Changes"
                variant="primary"
                size="sm"
                isLoading={saving}
                disabled={form.name.trim().length < 2 || !isProfileDirty}
              />
            </div>
          </form>
        )}
      </Card>
      )}

      {activeTab === "sessions" && <ActiveSessionsTab />}

      {activeTab === "history" && <MyLoginHistoryTab />}

      <ContactVerifyModal
        isOpen={otpModal.isOpen}
        title={modalTitle}
        subtitle={modalSubtitle}
        onVerify={handleModalVerify}
        onResend={handleModalResend}
        onClose={() => setOtpModal((p) => ({ ...p, isOpen: false }))}
      />

      <ChangePasswordModal
        isOpen={passwordModalOpen}
        admin={admin}
        onClose={() => setPasswordModalOpen(false)}
      />

      <ImagePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        src={admin.avatarUrl}
        alt={admin.name}
        title={admin.name}
        subtitle={admin.roleName || "Profile Picture"}
      />
    </div>
  );
}
