import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Settings, ChevronDown, Menu, LogOut, User, Bell } from "@/component/common/icons";
import { LogoutModal } from "@/component/common";
import { useAuth } from "@/context/AuthContext";
import { logoutHotelAdmin } from "@/lib/fetcher";
import AdminNavbarSearch from "./AdminNavbarSearch";
import { toast } from "@/lib/toast";

export default function AdminNavbar({ setIsOpen }) {
  const { admin, logout } = useAuth();
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen]);

  useEffect(() => {
    const handleRouteChange = () => setIsDropdownOpen(false);
    router.events.on("routeChangeStart", handleRouteChange);
    return () => router.events.off("routeChangeStart", handleRouteChange);
  }, [router.events]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutHotelAdmin();
    } catch {
      // Proceed with local logout even if network fails
    }
    logout();
    toast.success({ title: "Logged out", description: "You have been signed out safely." });
    await router.push("/login");
    setIsLoggingOut(false);
    setIsLogoutModalOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 h-[64px] bg-surface-elevated border-b border-border-default text-text-secondary flex shrink-0 items-center justify-between px-4 md:px-6 z-50">
        {/* LEFT SECTION */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="lg:hidden hover:bg-surface-subtle p-2 rounded-md text-text-secondary transition cursor-pointer"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>

          <AdminNavbarSearch />
        </div>

        {/* RIGHT SECTION */}
        <div className="flex items-center gap-2 md:gap-3 text-sm">
          <Link
            href="/admin/notifications"
            className="p-2 hover:bg-surface-subtle rounded-md transition text-text-secondary relative"
            title="Notifications"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-sm bg-status-danger ring-2 ring-surface-elevated" />
          </Link>

          <Link
            href="/admin/settings"
            className="hidden md:flex p-2 hover:bg-surface-subtle cursor-pointer rounded-md transition text-text-secondary"
            title="Settings"
          >
            <Settings size={18} />
          </Link>

          <div className="h-6 w-px bg-border-default hidden sm:block mx-1" />

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className={`flex items-center gap-2.5 cursor-pointer px-2 py-1.5 rounded-md transition duration-150 text-text-primary ${
                isDropdownOpen ? "bg-surface-subtle" : "hover:bg-surface-subtle"
              }`}
              aria-expanded={isDropdownOpen}
              aria-haspopup="true"
            >
              <div className="w-8 h-8 rounded-md bg-surface-subtle border border-border-default text-brand-primary flex items-center justify-center shrink-0 overflow-hidden">
                {admin?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={admin.avatarUrl}
                    alt={admin.name || "Avatar"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={15} />
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-xs font-semibold text-text-primary">
                  {admin?.name || "Hotel Admin"}
                </span>
                <span className="text-xs text-text-muted">
                  {admin?.role?.roleName || "Property Manager"}
                </span>
              </div>
              <ChevronDown
                size={14}
                className={`text-text-muted transition-transform duration-150 ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-surface-elevated rounded-md shadow-xl border border-border-default py-1.5 z-50 text-text-secondary animate-menu-in">
                <div className="px-3.5 py-2 border-b border-border-subtle">
                  <p className="text-xs font-semibold text-text-primary truncate">
                    {admin?.name || "Hotel Admin"}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {admin?.email || "manager@hotelsuite.com"}
                  </p>
                </div>
                <Link
                  href="/admin/profile"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium hover:bg-surface-subtle transition"
                >
                  <User size={14} className="text-text-muted" />
                  My Profile
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    setIsLogoutModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-status-danger hover:bg-status-danger-subdued transition text-left"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        isLoading={isLoggingOut}
      />
    </>
  );
}
