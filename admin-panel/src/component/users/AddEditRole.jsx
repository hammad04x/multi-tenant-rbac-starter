import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/router";
import {
  ShieldCheck,
  Search,
  Eye,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
} from "@/component/common/icons";
import { Badge, Button, Card, DashboardSkeleton, Input, SectionHeading } from "@/component/common";
import {
  createHotelRole,
  getHotelModules,
  getHotelRoleById,
  updateRolePermissions,
} from "@/lib/fetcher";
import { usePermission } from "@/hooks/usePermission";
import { toast } from "@/lib/toast";

const summarizeAccess = (row) => {
  const active = [];
  if (row.canRead) active.push("Read");
  if (row.canCreate) active.push("Create");
  if (row.canUpdate) active.push("Update");
  if (row.canDelete) active.push("Delete");
  return active.length > 0 ? active.join(", ") : "No access";
};

const countActive = (row) =>
  [row.canRead, row.canCreate, row.canUpdate, row.canDelete].filter(Boolean).length;

export default function RoleFormPage({ mode = "create", roleId = null }) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const { canCreate, canUpdate } = usePermission("roles");
  const hasAccess = isEdit ? canUpdate : canCreate;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [description, setDescription] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [initialPermissions, setInitialPermissions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!hasAccess) return;
    let active = true;

    const loadData = async () => {
      if (isEdit && roleId) {
        const res = await getHotelRoleById(roleId);
        if (!active) return;
        if (res?.error) {
          toast.error({ title: "Error", description: res.error.message });
          router.replace("/admin/users?tab=roles");
          return;
        }
        const role = res.data.data;
        setRoleName(role.roleName || "");
        setDescription(role.description || "");
        const loadedPerms = role.permissions || [];
        setPermissions(loadedPerms);
        setInitialPermissions(loadedPerms);
      } else {
        const res = await getHotelModules();
        if (!active) return;
        if (!res?.error && Array.isArray(res?.data?.data)) {
          setPermissions(
            res.data.data.map((m) => ({
              moduleKey: m.moduleKey,
              moduleName: m.name,
              canRead: false,
              canCreate: false,
              canUpdate: false,
              canDelete: false,
            }))
          );
        }
      }
      setLoading(false);
    };

    loadData();
    return () => {
      active = false;
    };
  }, [isEdit, roleId, router, hasAccess]);

  /**
   * Smart Read Dependency Rule:
   * - Enabling Create, Update, or Delete automatically enables Read.
   * - Disabling Read automatically disables Create, Update, and Delete.
   */
  const togglePermission = (moduleKey, field) => {
    setPermissions((prev) =>
      prev.map((row) => {
        if (row.moduleKey !== moduleKey) return row;

        if (field === "canRead") {
          const nextRead = !row.canRead;
          return nextRead
            ? { ...row, canRead: true }
            : { ...row, canRead: false, canCreate: false, canUpdate: false, canDelete: false };
        }

        const nextVal = !row[field];
        return {
          ...row,
          [field]: nextVal,
          canRead: nextVal ? true : row.canRead,
        };
      })
    );
  };

  const toggleRowAll = (moduleKey) => {
    setPermissions((prev) =>
      prev.map((row) => {
        if (row.moduleKey !== moduleKey) return row;
        const allSelected = row.canRead && row.canCreate && row.canUpdate && row.canDelete;
        const next = !allSelected;
        return {
          ...row,
          canRead: next,
          canCreate: next,
          canUpdate: next,
          canDelete: next,
        };
      })
    );
  };

  const handleGrantAll = () => {
    setPermissions((prev) =>
      prev.map((row) => ({
        ...row,
        canRead: true,
        canCreate: true,
        canUpdate: true,
        canDelete: true,
      }))
    );
  };

  const handleClearAll = () => {
    setPermissions((prev) =>
      prev.map((row) => ({
        ...row,
        canRead: false,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
      }))
    );
  };

  const filteredPermissions = useMemo(() => {
    if (!searchQuery.trim()) return permissions;
    const q = searchQuery.toLowerCase().trim();
    return permissions.filter(
      (p) => p.moduleName.toLowerCase().includes(q) || p.moduleKey.toLowerCase().includes(q)
    );
  }, [permissions, searchQuery]);

  const handleSave = async () => {
    if (!isEdit && !roleName.trim()) {
      toast.error({ title: "Role Name Required", description: "Please enter a role name." });
      return;
    }

    setSaving(true);
    try {
      const payloadPermissions = permissions.map((p) => ({
        moduleKey: p.moduleKey,
        canRead: p.canRead,
        canCreate: p.canCreate,
        canUpdate: p.canUpdate,
        canDelete: p.canDelete,
      }));

      let res;
      if (isEdit) {
        res = await updateRolePermissions(roleId, payloadPermissions);
      } else {
        res = await createHotelRole({
          roleName: roleName.trim(),
          description: description.trim() || null,
          permissions: payloadPermissions,
        });
      }

      if (res?.error) {
        toast.error({ title: "Save Failed", description: res.error.message });
        return;
      }

      toast.success({
        title: isEdit ? "Permissions Updated" : "Role Created",
        description: isEdit
          ? `Updated permissions for ${roleName}`
          : `${roleName} role created successfully`,
      });
      await router.push("/admin/users?tab=roles");
    } finally {
      setSaving(false);
    }
  };

  const hasPermissionChanges = useMemo(() => {
    if (!isEdit) return true;
    if (permissions.length !== initialPermissions.length) return true;
    return permissions.some((p) => {
      const orig = initialPermissions.find((o) => o.moduleKey === p.moduleKey);
      if (!orig) return true;
      return (
        Boolean(p.canRead) !== Boolean(orig.canRead) ||
        Boolean(p.canCreate) !== Boolean(orig.canCreate) ||
        Boolean(p.canUpdate) !== Boolean(orig.canUpdate) ||
        Boolean(p.canDelete) !== Boolean(orig.canDelete)
      );
    });
  }, [isEdit, permissions, initialPermissions]);

  if (!hasAccess) {
    return (
      <Card className="p-8 text-center space-y-2">
        <ShieldCheck size={28} className="mx-auto text-text-muted" />
        <h2 className="text-base font-semibold text-text-primary">Access Restricted</h2>
        <p className="text-xs text-text-muted">
          You do not have permission to {isEdit ? "edit" : "create"} security roles.
        </p>
      </Card>
    );
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-5 w-full min-w-0">
      {/* Top Header */}
      <SectionHeading
        title={isEdit ? `Edit Permissions: ${roleName}` : "New Security Role"}
        description={
          isEdit
            ? "Customize module access permissions for this role in your hotel"
            : "Define a new role and assign module access permissions"
        }
        action={
          <>
            <Button
              text="Cancel"
              variant="outline"
              onClick={() => router.push("/admin/users?tab=roles")}
              disabled={saving}
            />
            <Button
              text={isEdit ? "Save Permissions" : "Save Role"}
              variant="primary"
              isLoading={saving}
              disabled={isEdit ? !hasPermissionChanges : roleName.trim().length < 2}
              onClick={handleSave}
            />
          </>
        }
      />

      {/* Role Settings Card */}
      <Card title="Role Settings" padding="md">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Role Name"
            required
            placeholder="e.g. Front Desk Supervisor"
            value={roleName}
            disabled={isEdit}
            onChange={(e) => setRoleName(e.target.value)}
          />
          <Input
            label="Description"
            placeholder="Short summary of role responsibilities"
            value={description}
            disabled={isEdit}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </Card>

      {/* Permissions Matrix Card */}
      <Card padding="none" className="overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-border-default flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="w-full sm:w-80">
            <Input
              placeholder="Search permissions/modules..."
              startIcon={<Search size={15} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button text="Grant All" variant="outline" size="sm" onClick={handleGrantAll} />
            <Button text="Clear All" variant="outline" size="sm" onClick={handleClearAll} />
          </div>
        </div>

        {/* Matrix Header */}
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-12 items-center px-4 py-3 bg-brand-primary-subdued text-brand-primary text-xs font-medium border-b border-border-default">
              <div className="col-span-4">Module / Feature</div>
              <div className="col-span-1 text-center">Read</div>
              <div className="col-span-1 text-center">Create</div>
              <div className="col-span-1 text-center">Update</div>
              <div className="col-span-1 text-center">Delete</div>
              <div className="col-span-2 text-center">Select All</div>
              <div className="col-span-2 text-right">Status</div>
            </div>

            {/* Matrix Rows */}
            <div className="divide-y divide-border-subtle">
              {filteredPermissions.map((row) => {
                const activeCount = countActive(row);
                const allSelected = activeCount === 4;

                return (
                  <div
                    key={row.moduleKey}
                    className="grid grid-cols-12 items-center px-4 py-3.5 hover:bg-surface-subtle transition-colors"
                  >
                    {/* Module Name & Active Summary */}
                    <div className="col-span-4 flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-8 h-8 rounded-md bg-brand-primary-subdued text-brand-primary flex items-center justify-center shrink-0">
                        <ShieldCheck size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">
                          {row.moduleName}
                        </p>
                        <p className="text-xs text-text-muted truncate">{summarizeAccess(row)}</p>
                      </div>
                    </div>

                    {/* Read */}
                    <div className="col-span-1 flex justify-center">
                      <Button
                        type="button"
                        size="xs"
                        variant={row.canRead ? "primary" : "outline"}
                        text="Read"
                        rightIcon={<Eye size={12} />}
                        onClick={() => togglePermission(row.moduleKey, "canRead")}
                      />
                    </div>

                    {/* Create */}
                    <div className="col-span-1 flex justify-center">
                      <Button
                        type="button"
                        size="xs"
                        variant={row.canCreate ? "primary" : "outline"}
                        text="Create"
                        rightIcon={<Plus size={12} />}
                        onClick={() => togglePermission(row.moduleKey, "canCreate")}
                      />
                    </div>

                    {/* Update */}
                    <div className="col-span-1 flex justify-center">
                      <Button
                        type="button"
                        size="xs"
                        variant={row.canUpdate ? "primary" : "outline"}
                        text="Update"
                        rightIcon={<Edit size={12} />}
                        onClick={() => togglePermission(row.moduleKey, "canUpdate")}
                      />
                    </div>

                    {/* Delete */}
                    <div className="col-span-1 flex justify-center">
                      <Button
                        type="button"
                        size="xs"
                        variant={row.canDelete ? "danger" : "outline"}
                        text="Delete"
                        rightIcon={<Trash2 size={12} />}
                        onClick={() => togglePermission(row.moduleKey, "canDelete")}
                      />
                    </div>

                    {/* Select All Row */}
                    <div className="col-span-2 flex justify-center">
                      <Button
                        type="button"
                        size="xs"
                        variant={allSelected ? "secondary" : "outline"}
                        text="All"
                        leftIcon={allSelected ? <CheckCircle size={12} /> : null}
                        onClick={() => toggleRowAll(row.moduleKey)}
                      />
                    </div>

                    {/* Status */}
                    <div className="col-span-2 flex justify-end">
                      <Badge variant={activeCount > 0 ? "success" : "neutral"}>
                        {activeCount} / 4 Active
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
