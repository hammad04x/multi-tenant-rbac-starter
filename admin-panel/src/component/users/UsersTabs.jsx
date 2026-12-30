import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import { Users, ShieldCheck, Search, Plus } from "@/component/common/icons";
import { AnimatedTabs, Button, Card, Input, SectionHeading } from "@/component/common";
import { usePermission } from "@/hooks/usePermission";
import { getHotelRoles } from "@/lib/fetcher";
import UsersTab from "./tabs/UsersTab";
import RolesPermissionsTab from "./tabs/RolesPermissionsTab";

export default function UsersTabs() {
  const router = useRouter();
  const { canRead: canReadUsers, canCreate: canCreateUsers } = usePermission("users");
  const { canRead: canReadRoles, canCreate: canCreateRoles } = usePermission("roles");

  const [activeTab, setActiveTab] = useState(() =>
    router.query.tab === "roles" ? "roles" : "users"
  );
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [roles, setRoles] = useState([]);
  const [addUserOpen, setAddUserOpen] = useState(false);

  const rolesLoadedRef = useRef(false);

  // 500ms debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const ensureRolesLoaded = useCallback(async () => {
    if (rolesLoadedRef.current) return;
    rolesLoadedRef.current = true;
    const res = await getHotelRoles();
    if (!res?.error && Array.isArray(res?.data?.data)) {
      setRoles(res.data.data);
    } else {
      rolesLoadedRef.current = false;
    }
  }, []);

  const tabFromUrl = router.query.tab === "roles" ? "roles" : null;
  const effectiveTab =
    tabFromUrl || (activeTab === "users" && !canReadUsers && canReadRoles ? "roles" : activeTab);

  if (!canReadUsers && !canReadRoles) {
    return (
      <Card className="p-8 text-center space-y-2">
        <ShieldCheck size={28} className="mx-auto text-text-muted" />
        <h2 className="text-base font-semibold text-text-primary">Access Restricted</h2>
        <p className="text-xs text-text-muted">
          You do not have permission to view users or security roles.
        </p>
      </Card>
    );
  }

  const headingAction =
    effectiveTab === "users" && canCreateUsers ? (
      <Button
        text="Add Staff User"
        variant="primary"
        leftIcon={<Plus size={15} />}
        onClick={() => {
          ensureRolesLoaded();
          setAddUserOpen(true);
        }}
      />
    ) : effectiveTab === "roles" && canCreateRoles ? (
      <Button
        text="Add Role"
        variant="primary"
        leftIcon={<Plus size={15} />}
        href="/admin/users/roles/create"
      />
    ) : null;

  return (
    <div className="space-y-5 w-full min-w-0">
      <SectionHeading
        title="Users & Security Roles"
        description="Manage hotel staff accounts, HR profiles, and role-based module permissions."
        action={headingAction}
      />

      <Card padding="sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <AnimatedTabs
            activeTab={effectiveTab}
            tabs={[
              ...(canReadUsers
                ? [{ id: "users", label: "Users", icon: <Users size={15} /> }]
                : []),
              ...(canReadRoles
                ? [{ id: "roles", label: "Roles & Permissions", icon: <ShieldCheck size={15} /> }]
                : []),
            ]}
            onChange={(nextTab) => {
              setActiveTab(nextTab);
              setSearchInput("");
              router.replace(
                nextTab === "roles" ? "/admin/users?tab=roles" : "/admin/users",
                undefined,
                { shallow: true }
              );
            }}
          />

          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1">
              <Input
                placeholder={
                  effectiveTab === "users"
                    ? "Search staff by name, email, code, department..."
                    : "Search roles..."
                }
                startIcon={<Search size={15} />}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            {effectiveTab === "users" && (
              <div className="w-full sm:w-48 shrink-0">
                <Input
                  type="select"
                  value={roleFilter}
                  onFocus={ensureRolesLoaded}
                  onMouseDown={ensureRolesLoaded}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  options={[
                    { value: "", label: "All Roles" },
                    ...roles.map((r) => ({ value: r.id, label: r.roleName })),
                  ]}
                />
              </div>
            )}
          </div>
        </div>
      </Card>

      {effectiveTab === "users" && canReadUsers && (
        <UsersTab
          key={`${roleFilter}-${debouncedSearch}`}
          searchQuery={debouncedSearch}
          roleFilter={roleFilter}
          roles={roles}
          addUserOpen={addUserOpen}
          onCloseAddUser={() => setAddUserOpen(false)}
          onEnsureRoles={ensureRolesLoaded}
        />
      )}

      {effectiveTab === "roles" && canReadRoles && (
        <RolesPermissionsTab searchQuery={debouncedSearch} />
      )}
    </div>
  );
}
