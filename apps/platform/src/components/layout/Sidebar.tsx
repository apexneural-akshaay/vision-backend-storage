import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { PanelLeftClose, PanelLeft, Cpu, ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/cn";
import { useSessionStore } from "@vision/auth";
import { navConfig, type NavSection } from "@/data/nav.config";
import { useUIStore } from "@/stores/ui.store";

export function Sidebar() {
  const { t } = useTranslation();
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggle = useUIStore((s) => s.toggleSidebar);
  const role = useSessionStore((s) => s.session?.user.role ?? null);
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["training", "client-deployments"]),
  );

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filteredNav = navConfig.filter(
    (section) => role && section.roles.includes(role),
  );

  // Group into platform / operations / account
  const platformSections = filteredNav.filter((s) =>
    ["training", "client-deployments", "model-zoo", "pipeline-builder"].includes(
      s.id,
    ),
  );
  const opsSections = filteredNav.filter((s) =>
    ["devices"].includes(s.id),
  );
  const accountSections = filteredNav.filter((s) =>
    ["settings", "platform-access"].includes(s.id),
  );

  const renderSection = (section: NavSection) => {
    if (section.children) {
      // Expandable section
      const isExpanded = expandedSections.has(section.id);
      const isChildActive = section.children.some((c) =>
        location.pathname.startsWith(c.path),
      );

      return (
        <div key={section.id} className="mb-1">
          <button
            onClick={() => !collapsed && toggleSection(section.id)}
            className={cn(
              "group flex w-full items-center gap-3 rounded-button px-3 py-2 text-sm font-medium transition-colors",
              collapsed && "justify-center px-0",
              isChildActive
                ? "text-accent"
                : "text-text-secondary hover:bg-surface-2 hover:text-text-primary",
            )}
            title={collapsed ? t(section.i18nKey, section.label) : undefined}
          >
            <section.icon
              size={18}
              className={cn(
                isChildActive ? "text-accent" : "text-text-muted",
              )}
            />
            {!collapsed && (
              <>
                <span className="flex-1 truncate text-left">
                  {t(section.i18nKey, section.label)}
                </span>
                <ChevronDown
                  size={14}
                  className={cn(
                    "text-text-muted transition-transform",
                    isExpanded && "rotate-180",
                  )}
                />
              </>
            )}
          </button>
          {!collapsed && isExpanded && (
            <div className="ml-4 mt-0.5 border-l border-border pl-3">
              {section.children
                .filter((c) => role && c.roles.includes(role))
                .map((child) => {
                  const isActive =
                    location.pathname === child.path ||
                    location.pathname.startsWith(child.path + "/");
                  return (
                    <div key={child.id}>
                      {child.group && (
                        <p className="mb-0.5 mt-2.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted/60 first:mt-0">
                          {child.groupI18nKey ? t(child.groupI18nKey, child.group) : child.group}
                        </p>
                      )}
                      <NavLink
                        to={child.path}
                        className={cn(
                          "flex items-center gap-2.5 rounded-button px-2.5 py-1.5 text-xs font-medium transition-colors",
                          isActive
                            ? "bg-accent-muted text-accent"
                            : "text-text-secondary hover:bg-surface-2 hover:text-text-primary",
                        )}
                      >
                        <child.icon
                          size={14}
                          className={cn(
                            isActive ? "text-accent" : "text-text-muted",
                          )}
                        />
                        <span className="truncate">{t(child.i18nKey, child.label)}</span>
                      </NavLink>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      );
    }

    // Single link section
    const isActive = section.path
      ? location.pathname.startsWith(section.path)
      : false;
    return (
      <NavLink
        key={section.id}
        to={section.path || "/"}
        className={cn(
          "group mb-1 flex items-center gap-3 rounded-button px-3 py-2 text-sm font-medium transition-colors",
          collapsed && "justify-center px-0",
          isActive
            ? "bg-accent-muted text-accent"
            : "text-text-secondary hover:bg-surface-2 hover:text-text-primary",
        )}
        title={collapsed ? t(section.i18nKey, section.label) : undefined}
      >
        <section.icon
          size={18}
          className={cn(isActive ? "text-accent" : "text-text-muted")}
        />
        {!collapsed && <span className="truncate">{t(section.i18nKey, section.label)}</span>}
      </NavLink>
    );
  };

  const renderGroup = (label: string, sections: NavSection[]) => {
    if (sections.length === 0) return null;
    return (
      <div className="mb-3">
        {!collapsed && (
          <p className="mb-1.5 px-3 text-2xs font-medium uppercase tracking-wider text-text-muted">
            {label}
          </p>
        )}
        {sections.map(renderSection)}
      </div>
    );
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-30 flex h-screen flex-col border-r border-border bg-surface-1 transition-[width] duration-200",
        collapsed ? "w-sidebar-collapsed" : "w-sidebar-expanded",
      )}
    >
      {/* Logo */}
      <div className="flex h-topbar items-center gap-3 border-b border-border px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button bg-accent text-white">
          <Cpu size={18} />
        </div>
        {!collapsed && (
          <div className="flex min-w-0 flex-1 items-center justify-between">
            <span className="truncate text-md font-semibold text-text-primary">
              Vision AI
            </span>
            <span className="rounded bg-surface-3 px-1.5 py-0.5 text-2xs font-medium text-text-muted">
              Platform
            </span>
          </div>
        )}
      </div>

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {renderGroup(t("platform.platformGroup", "PLATFORM"), platformSections)}
        {renderGroup(t("platform.operationsGroup", "OPERATIONS"), opsSections)}
        {renderGroup(t("platform.accountGroup", "ACCOUNT"), accountSections)}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-border p-2">
        <button
          onClick={toggle}
          className="flex w-full items-center justify-center gap-2 rounded-button py-2 text-sm text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary"
        >
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
          {!collapsed && <span>{t("platform.collapse", "Collapse")}</span>}
        </button>
      </div>
    </aside>
  );
}
