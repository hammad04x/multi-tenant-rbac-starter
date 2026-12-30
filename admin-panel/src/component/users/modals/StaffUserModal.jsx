import React, { useEffect, useRef, useState } from "react";
import { Mail, Phone, Shield, Upload, User, Users } from "@/component/common/icons";
import { BaseModal, Button, ImagePreviewModal, Input } from "@/component/common";
import { createHotelUser, updateHotelUser, uploadStaffAvatar } from "@/lib/fetcher";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/lib/toast";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  roleId: "",
  department: "",
  designation: "",
  shift: "",
  baseSalary: "",
  isActive: "true",
};

const getInitialForm = (editingUser, roles) => {
  if (!editingUser) {
    return { ...EMPTY_FORM, roleId: roles[0]?.id || "" };
  }
  return {
    name: editingUser.name || "",
    email: editingUser.email || "",
    phone: editingUser.phone === "-" ? "" : editingUser.phone || "",
    password: "",
    roleId: editingUser.roleId || "",
    department: editingUser.department === "-" ? "" : editingUser.department || "",
    designation: editingUser.designation === "-" ? "" : editingUser.designation || "",
    shift: editingUser.shift === "-" ? "" : editingUser.shift || "",
    baseSalary:
      editingUser.baseSalary !== null && editingUser.baseSalary !== undefined
        ? String(editingUser.baseSalary)
        : "",
    isActive: editingUser.isActive === false ? "false" : "true",
  };
};

export default function StaffUserModal({ isOpen, editingUser, roles, onClose, onSaved }) {
  const { encryptPassword } = useAuth();
  const modalKey = isOpen ? editingUser?.id || "create" : "closed";
  const [lastKey, setLastKey] = useState(modalKey);
  const [form, setForm] = useState(() => getInitialForm(editingUser, roles));
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(editingUser?.avatarUrl || "");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  if (modalKey !== lastKey) {
    setLastKey(modalKey);
    if (isOpen) {
      setForm(getInitialForm(editingUser, roles));
      setAvatarFile(null);
      setAvatarPreview(editingUser?.avatarUrl || "");
      setPreviewOpen(false);
    }
  }

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleFileChange = (e) => {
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

    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error({
        title: "Invalid Phone",
        description: "Enter a valid 10-digit Indian mobile number (starts with 6-9).",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        roleId: form.roleId || roles[0]?.id || "",
        department: form.department.trim() || null,
        designation: form.designation.trim() || null,
        shift: form.shift.trim() || null,
        baseSalary: form.baseSalary !== "" ? Number(form.baseSalary) : null,
      };

      if (editingUser) {
        payload.isActive = form.isActive === "true";
      }

      const res = editingUser
        ? await updateHotelUser(editingUser.id, payload)
        : await createHotelUser({
            ...payload,
            email: form.email.trim().toLowerCase(),
            password: encryptPassword(form.password),
          });

      if (res?.error) {
        toast.error({ title: "Save Failed", description: res.error.message });
        return;
      }

      const staffId = editingUser?.id || res?.data?.data?.id;
      if (avatarFile && staffId) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);
        const uploadRes = await uploadStaffAvatar(staffId, formData);
        if (uploadRes?.error) {
          toast.error({
            title: "Photo Upload Failed",
            description: uploadRes.error.message,
          });
        }
      }

      toast.success({
        title: editingUser ? "Staff Updated" : "Staff Added",
        description: `${form.name} has been saved.`,
      });
      onSaved?.();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const isPhoneValid = !form.phone || /^[6-9]\d{9}$/.test(form.phone.trim());
  const isFormValid =
    form.name.trim().length >= 2 &&
    Boolean(form.roleId || roles[0]?.id) &&
    isPhoneValid &&
    (Boolean(editingUser) ||
      (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) &&
        form.password.length >= 6));

  const initialForm = editingUser ? getInitialForm(editingUser, roles) : null;
  const isDirty =
    !editingUser ||
    Boolean(avatarFile) ||
    form.name.trim() !== initialForm.name.trim() ||
    form.phone.trim() !== initialForm.phone.trim() ||
    form.roleId !== initialForm.roleId ||
    form.department.trim() !== initialForm.department.trim() ||
    form.designation.trim() !== initialForm.designation.trim() ||
    form.shift.trim() !== initialForm.shift.trim() ||
    form.baseSalary.trim() !== initialForm.baseSalary.trim() ||
    form.isActive !== initialForm.isActive;

  return (
    <>
      <BaseModal
        isOpen={isOpen}
        onClose={onClose}
        title={editingUser ? "Edit Staff User" : "Add Staff User"}
        subtitle={
          editingUser
            ? "Update staff profile, assigned role, and HR details."
            : "Create a staff login account and configure their HR profile."
        }
        className="max-w-2xl"
        disableClose={saving}
        footer={
          <>
            <Button
              text="Cancel"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={saving}
            />
            <Button
              type="submit"
              form="staff-user-form"
              text={editingUser ? "Save Changes" : "Create Staff"}
              variant="primary"
              size="sm"
              isLoading={saving}
              disabled={!isFormValid || !isDirty}
            />
          </>
        }
      >
        <form id="staff-user-form" onSubmit={handleSave} className="space-y-5">
          {/* Profile Picture */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-3 rounded-md border border-border-subtle bg-surface-subtle">
            <div className="flex items-center gap-3 min-w-0">
              {avatarPreview ? (
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="w-12 h-12 rounded-md border border-border-default overflow-hidden shrink-0 cursor-pointer hover:ring-2 hover:ring-brand-primary/30 transition"
                  title="Click to preview image"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={avatarPreview} alt={form.name || "Staff"} className="w-full h-full object-cover" />
                </button>
              ) : (
                <div className="w-12 h-12 rounded-md bg-surface-elevated border border-border-default flex items-center justify-center text-text-muted shrink-0">
                  <User size={20} />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-text-primary">Profile Picture</p>
                <p className="text-[11px] text-text-muted">JPG, PNG, or WEBP up to 5 MB.</p>
              </div>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
              <Button
                type="button"
                text={avatarPreview ? "Change Photo" : "Upload Photo"}
                variant="outline"
                size="xs"
                leftIcon={<Upload size={13} />}
                onClick={() => fileInputRef.current?.click()}
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-1.5 border-b border-border-subtle">
              <Shield size={15} className="text-brand-primary" />
              <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Account & Role
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                placeholder="e.g. Rahul Sharma"
                startIcon={<User size={15} />}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
              <Input
                label="Role"
                type="select"
                required
                value={form.roleId}
                onChange={(e) => setForm((p) => ({ ...p, roleId: e.target.value }))}
                options={roles.map((r) => ({ value: r.id, label: r.roleName }))}
              />

              {!editingUser ? (
                <>
                  <Input
                    label="Email"
                    type="email"
                    required
                    placeholder="staff@hotel.com"
                    startIcon={<Mail size={15} />}
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  />
                  <Input
                    label="Password"
                    type="password"
                    required
                    placeholder="Min. 6 characters"
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  />
                </>
              ) : editingUser.roleCode !== "hotel_admin" &&
                editingUser.roleName !== "Hotel Admin" ? (
                <Input
                  label="Account Status"
                  type="select"
                  value={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.value }))}
                  options={[
                    { value: "true", label: "Active" },
                    { value: "false", label: "Inactive" },
                  ]}
                />
              ) : null}

              <Input
                label="Mobile (10 Digits)"
                inputMode="numeric"
                maxLength={10}
                placeholder="9876543210"
                startIcon={<Phone size={15} />}
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))
                }
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-1.5 border-b border-border-subtle">
              <Users size={15} className="text-brand-primary" />
              <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                HR & Shift Details
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Department"
                placeholder="Front Desk / HR"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              />
              <Input
                label="Designation"
                placeholder="Senior Cashier"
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
              <Input
                label="Base Salary (₹)"
                type="number"
                min="0"
                placeholder="e.g. 25000"
                value={form.baseSalary}
                onChange={(e) => setForm((p) => ({ ...p, baseSalary: e.target.value }))}
              />
            </div>
          </div>
        </form>
      </BaseModal>

      <ImagePreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        src={avatarPreview}
        title={form.name || "Staff Photo"}
      />
    </>
  );
}
