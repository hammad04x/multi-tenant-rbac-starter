import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Building2, ChevronDown, X } from "@/component/common/icons";
import { menuItems } from "@/config/navigation";
import { useSidebarBadges } from "@/context/SidebarBadgeContext";
import { useAuth } from "@/context/AuthContext";

export default function Sidebar({ isOpen, setIsOpen }) {
  const router = useRouter();
  const pathname = router.pathname;
  const { badges, resetBadge } = useSidebarBadges();
  const { admin } = useAuth();

  const canViewModule = (moduleKey) => {
    if (!moduleKey) return true;
    if (!admin) return false;
    if (admin.role?.roleCode === "hotel_admin") return true;
    // Users & Roles tab is visible if user has read access to either users or roles
    if (moduleKey === "users") {
      return (admin.permissions || []).some(
        (p) => (p.moduleKey === "users" || p.moduleKey === "roles") && p.canRead
      );
    }
    return (admin.permissions || []).some((p) => p.moduleKey === moduleKey && p.canRead);
  };

  const [expandedMenus, setExpandedMenus] = useState(() => {
    const initial = {};
    menuItems.forEach((item) => {
      if (item.subItems?.some((sub) => pathname === sub.path || pathname.startsWith(`${sub.path}/`))) {
        initial[item.label] = true;
      }
    });
    return initial;
  });

  const toggleMenu = (label) => {
    setExpandedMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const isItemActive = (item) => {
    if (pathname === item.path || pathname.startsWith(`${item.path}/`)) return true;
    if (item.subItems?.some((sub) => pathname === sub.path || pathname.startsWith(`${sub.path}/`))) {
      return true;
    }
    return false;
  };

  const getItemBadgeCount = (item) => {
    if (!item) return 0;
    if (item.subItems && item.subItems.length > 0) {
      const subTotal = item.subItems.reduce((acc, sub) => acc + (badges?.[sub.path] || 0), 0);
      return subTotal > 0 ? subTotal : badges?.[item.path] || 0;
    }
    return badges?.[item.path] || 0;
  };

  const sections = [];
  menuItems
    .filter((item) => canViewModule(item.moduleKey))
    .forEach((item) => {
      const secName = item.section || "General";
      let sec = sections.find((s) => s.title === secName);
      if (!sec) {
        sec = { title: secName, items: [] };
        sections.push(sec);
      }
      sec.items.push(item);
    });

  return (
    <aside
      className={`fixed top-0 left-0 h-dvh w-[256px] bg-surface-elevated border-r border-border-default flex flex-col transition-transform duration-300 z-[999] ${
        isOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      {/* BRAND HEADER */}
      <div className="h-[64px] flex items-center justify-between px-5 border-b border-border-default shrink-0 bg-surface-elevated text-text-primary">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-brand-primary text-text-inverted flex items-center justify-center shrink-0 shadow-2xs">
            <Building2 size={18} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-text-primary">HotelSuite</p>
            <p className="text-xs font-normal text-text-muted">Admin Panel</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="lg:hidden p-1 rounded-sm hover:bg-surface-subtle text-text-secondary"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 overflow-y-auto no-scrollbar py-4 px-3 space-y-5">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-2 text-xs font-medium uppercase tracking-wider text-text-muted">
              {section.title}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);
                const badgeCount = getItemBadgeCount(item);
                const hasSub = Boolean(item.subItems && item.subItems.length > 0);
                const isExpanded = Boolean(expandedMenus[item.label]);

                if (hasSub) {
                  return (
                    <div key={item.path}>
                      <button
                        type="button"
                        onClick={() => toggleMenu(item.label)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          active
                            ? "bg-brand-primary-subdued text-brand-primary font-semibold"
                            : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            size={18}
                            className={`shrink-0 ${active ? "text-brand-primary" : "text-text-muted"}`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {badgeCount > 0 && (
                            <span className="px-1.5 py-0.5 text-xs font-medium rounded-sm bg-brand-primary text-text-inverted">
                              {badgeCount}
                            </span>
                          )}
                          <ChevronDown
                            size={15}
                            className={`text-text-muted transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="mt-1 ml-4 pl-3 border-l-2 border-border-subtle space-y-1">
                          {item.subItems.map((sub) => {
                            const SubIcon = sub.icon;
                            const subActive = pathname === sub.path;
                            return (
                              <Link
                                key={sub.path}
                                href={sub.path}
                                onClick={() => {
                                  resetBadge(sub.path);
                                  setIsOpen(false);
                                }}
                                className={`flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                                  subActive
                                    ? "bg-brand-primary text-text-inverted shadow-2xs"
                                    : "text-text-secondary hover:bg-surface-subtle hover:text-brand-primary"
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  {SubIcon && <SubIcon size={14} />}
                                  <span>{sub.label}</span>
                                </div>
                                {badges?.[sub.path] > 0 && (
                                  <span
                                    className={`px-1.5 py-0.5 text-xs font-medium rounded-sm ${
                                      subActive
                                        ? "bg-surface-elevated text-brand-primary"
                                        : "bg-brand-primary text-text-inverted"
                                    }`}
                                  >
                                    {badges[sub.path]}
                                  </span>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => {
                      resetBadge(item.path);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      active
                        ? "bg-brand-primary text-text-inverted shadow-2xs"
                        : "text-text-secondary hover:bg-surface-subtle hover:text-text-primary"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        size={18}
                        className={`shrink-0 ${active ? "text-text-inverted" : "text-text-muted"}`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {badgeCount > 0 && (
                      <span
                        className={`px-1.5 py-0.5 text-xs font-medium rounded-sm ${
                          active
                            ? "bg-surface-elevated text-brand-primary"
                            : "bg-brand-primary text-text-inverted"
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* FOOTER INFO */}
      <div className="p-4 border-t border-border-subtle bg-surface-subtle text-xs text-text-muted">
        <p className="font-medium text-text-secondary">HotelSuite v1.0</p>
        <p>Hotel Admin Console</p>
      </div>
    </aside>
  );
}
