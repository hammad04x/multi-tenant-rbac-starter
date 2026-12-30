import { useRouter } from "next/router";
import { useState } from "react";
import Sidebar from "../sidebar/Sidebar";
import AdminNavbar from "./AdminNavbar";
import { SidebarBadgeProvider } from "@/context/SidebarBadgeContext";

export default function Layout({ children }) {
  const router = useRouter();
  const isAdminPanel = router.pathname.startsWith("/admin");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (!isAdminPanel) {
    return <main>{children}</main>;
  }

  return (
    <SidebarBadgeProvider>
      <div className="flex h-dvh overflow-hidden bg-canvas-base">
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-surface-overlay z-[998] lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden lg:pl-[256px]">
          <AdminNavbar setIsOpen={setIsSidebarOpen} />

          <main id="main-content" className="p-3 flex-1 overflow-y-auto overflow-x-hidden">
            {children}
          </main>
        </div>
      </div>
    </SidebarBadgeProvider>
  );
}
