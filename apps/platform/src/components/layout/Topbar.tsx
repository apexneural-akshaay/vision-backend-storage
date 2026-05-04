import { useState, useRef, useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { Search, Bell, Sun, Moon, Monitor, ChevronRight, Shield, AlertTriangle, AlertOctagon, Info, X, LogOut, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/stores/ui.store";
import { useSessionStore, useUser, ROLE_LABELS, type AnyRole } from "@vision/auth";
import { useMonitoringStore } from "@/stores/monitoring.store";
import { WSStatusDot } from "@/components/shared/WSStatusDot";
import { relativeTime } from "@/utils/formatters";

const themeOptions = [
  { value: "light" as const, icon: Sun, label: "Light" },
  { value: "dark" as const, icon: Moon, label: "Dark" },
  { value: "system" as const, icon: Monitor, label: "System" },
];

const roleColors: Partial<Record<AnyRole, string>> = {
  super_admin: "bg-error-muted text-error border-error-border",
  admin: "bg-accent-muted text-accent border-border-accent",
  viewer: "bg-info-muted text-info border-info-border",
};

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}

function useBreadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split("/").filter(Boolean);
  const crumbs: { label: string; path: string }[] = [];

  const labelMap: Record<string, string> = {
    training: "Training",
    "client-deployments": "Client Deployments",
    "model-zoo": "Model Zoo",
    "pipeline-builder": "Pipeline Builder",
    devices: "Devices",
    ops: "Ops",
    settings: "Settings",
    clients: "Clients",
    branches: "Branches",
    "mac-minis": "Mac Minis",
    catalog: "Catalog",
    deploy: "Deploy",
    pipelines: "Pipelines",
    overview: "Overview",
    dashboard: "Dashboard",
    "base-models": "Base Models",
    datasets: "Datasets",
    "fine-tuning": "Fine-Tuning",
    jobs: "Jobs",
    experiments: "Experiments",
    evaluation: "Evaluation",
    "model-registry": "Model Registry",
    deployments: "Deployments",
  };

  let path = "";
  for (const seg of segments) {
    path += `/${seg}`;
    const label = labelMap[seg] || seg;
    crumbs.push({ label, path });
  }

  return crumbs;
}

const sevIcon: Record<string, typeof Info> = { info: Info, warning: AlertTriangle, critical: AlertOctagon };
const sevColor: Record<string, string> = { info: "text-info", warning: "text-warning", critical: "text-error" };

export function Topbar() {
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const navigate = useNavigate();
  const user = useUser();
  const logout = useSessionStore((s) => s.logout);
  const role = user?.role as AnyRole | undefined;
  const crumbs = useBreadcrumbs();
  const unreadCount = useMonitoringStore((s) => s.unreadAlertCount);
  const alerts = useMonitoringStore((s) => s.alerts);
  const markAllRead = useMonitoringStore((s) => s.markAllRead);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const recentAlerts = alerts.filter((a) => !a.resolved).slice(0, 5);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-topbar shrink-0 items-center justify-between border-b border-border bg-surface-1/80 px-6 backdrop-blur-sm">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm">
        <Link
          to="/"
          className="text-text-muted transition-colors hover:text-text-secondary"
        >
          Platform
        </Link>
        {crumbs.map((crumb, i) => (
          <span key={crumb.path} className="flex items-center gap-1.5">
            <ChevronRight size={14} className="text-text-disabled" />
            {i === crumbs.length - 1 ? (
              <span className="font-medium text-text-primary">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.path}
                className="text-text-muted transition-colors hover:text-text-secondary"
              >
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-1.5">
        {/* Search */}
        <button className="flex h-8 items-center gap-2 rounded-button border border-border bg-surface-2 px-3 text-sm text-text-muted transition-colors hover:border-border-emphasis">
          <Search size={14} />
          <span className="hidden sm:inline">Search...</span>
          <kbd className="ml-2 hidden rounded bg-surface-3 px-1.5 py-0.5 text-2xs font-medium text-text-muted sm:inline">
            ⌘K
          </kbd>
        </button>

        {/* Theme toggle */}
        <div className="ml-1 flex items-center rounded-button border border-border bg-surface-2 p-0.5">
          {themeOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTheme(opt.value)}
              title={opt.label}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-badge transition-colors",
                theme === opt.value
                  ? "bg-surface-1 text-text-primary shadow-card"
                  : "text-text-muted hover:text-text-secondary",
              )}
            >
              <opt.icon size={14} />
            </button>
          ))}
        </div>

        {/* WS Status Dot */}
        <div className="ml-1"><WSStatusDot /></div>

        {/* Alert Bell */}
        <div className="relative ml-1">
          <button onClick={() => setAlertsOpen(!alertsOpen)} className="relative flex h-8 w-8 items-center justify-center rounded-button text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary">
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[9px] font-bold text-white animate-pulse">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* Alert dropdown */}
          {alertsOpen && (
            <div className="absolute right-0 top-full mt-2 w-[340px] rounded-card border border-border bg-surface-1 shadow-dropdown z-50">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <span className="text-xs font-semibold text-text-primary">Alerts</span>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-2xs text-accent hover:underline">Mark all read</button>
                  )}
                  <button onClick={() => setAlertsOpen(false)} className="text-text-muted hover:text-text-primary"><X size={12} /></button>
                </div>
              </div>
              <div className="max-h-[300px] overflow-y-auto divide-y divide-border">
                {recentAlerts.length === 0 ? (
                  <div className="py-6 text-center text-xs text-text-muted">No active alerts</div>
                ) : (
                  recentAlerts.map((alert) => {
                    const Icon = sevIcon[alert.severity] ?? Info;
                    return (
                      <div key={alert.id} className={cn("flex items-start gap-2.5 px-4 py-2.5", !alert.acknowledged && "bg-surface-2/50")}>
                        <Icon size={13} className={cn("mt-0.5 shrink-0", sevColor[alert.severity])} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-text-primary">{alert.title}</p>
                          <p className="text-2xs text-text-muted mt-0.5">{alert.deviceSerial} &middot; {alert.clientName}</p>
                          <p className="text-2xs text-text-muted">{relativeTime(alert.timestamp)}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Role badge */}
        {role && (
          <div
            className={cn(
              "ml-1 flex items-center gap-1.5 rounded-badge border px-2 py-1 text-2xs font-semibold",
              roleColors[role] ?? "bg-surface-2 text-text-secondary border-border",
            )}
          >
            <Shield size={10} />
            {ROLE_LABELS[role]}
          </div>
        )}

        {/* User menu */}
        <div className="relative ml-1" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((s) => !s)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-accent text-xs font-semibold text-white transition-transform hover:scale-105"
            aria-label="User menu"
          >
            {user ? initialsOf(user.name) : '?'}
          </button>

          {menuOpen && user && (
            <div className="absolute right-0 top-full mt-2 w-64 rounded-card border border-border bg-surface-1 shadow-dropdown z-50">
              <div className="border-b border-border px-4 py-3">
                <p className="text-sm font-semibold text-text-primary truncate">{user.name}</p>
                <p className="text-2xs text-text-muted truncate">{user.email}</p>
                <p className="mt-1 text-2xs text-text-muted">{ROLE_LABELS[user.role]}</p>
              </div>
              <div className="p-1">
                <Link
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-button px-3 py-2 text-xs text-text-secondary hover:bg-surface-2 hover:text-text-primary"
                >
                  <UserIcon size={13} />
                  Settings
                </Link>
                <Link
                  to="/change-password"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-button px-3 py-2 text-xs text-text-secondary hover:bg-surface-2 hover:text-text-primary"
                >
                  <UserIcon size={13} />
                  Change password
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-button px-3 py-2 text-xs text-error hover:bg-error-muted"
                >
                  <LogOut size={13} />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
