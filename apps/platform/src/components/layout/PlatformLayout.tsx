import { Outlet } from "react-router-dom";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/stores/ui.store";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function PlatformLayout() {
  const collapsed = useUIStore((s) => s.sidebarCollapsed);

  return (
    <div className="flex h-screen flex-col bg-surface-0">
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div
          className={cn(
            "flex flex-1 flex-col transition-[margin-left] duration-200",
            collapsed ? "ml-sidebar-collapsed" : "ml-sidebar-expanded",
          )}
        >
          <Topbar />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="mx-auto max-w-content">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
