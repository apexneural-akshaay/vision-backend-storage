import { useState } from "react";
import {
  Settings, User, Globe, Bell, Shield, Users,
  Cpu, Eye, EyeOff, UserPlus,
  Check, Mail, Clock, CalendarDays, Hash,
  Monitor, LogOut, Smartphone, Link2, MessageSquare,
  Sun, Moon, Save, AlertTriangle, Server,
} from "lucide-react";
import { PageHeader } from "@vision/ui";
import { Select } from "@vision/ui";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody } from "@vision/ui";
import {
  Table, TableHead, TableTh, TableBody, TableRow, TableCell,
} from "@vision/ui";
import { useUIStore } from "@/stores/ui.store";
import { cn } from "@/lib/cn";

/* ── Constants ─────────────────────────────────────────────────────────────── */

const LANGUAGE_OPTIONS = [
  { value: "en",    label: "English" },
  { value: "ar",    label: "العربية  (Arabic)" },
  { value: "fr",    label: "Français  (French)" },
  { value: "de",    label: "Deutsch  (German)" },
  { value: "hi",    label: "हिन्दी  (Hindi)" },
  { value: "ja",    label: "日本語  (Japanese)" },
  { value: "pt",    label: "Português  (Portuguese)" },
  { value: "es",    label: "Español  (Spanish)" },
  { value: "zh",    label: "中文 简体  (Chinese Simplified)" },
];

const TIMEZONE_OPTIONS = [
  { value: "UTC",                  label: "UTC  (UTC+0)" },
  { value: "America/New_York",     label: "Eastern Time  (UTC−5/−4)" },
  { value: "America/Chicago",      label: "Central Time  (UTC−6/−5)" },
  { value: "America/Denver",       label: "Mountain Time  (UTC−7/−6)" },
  { value: "America/Los_Angeles",  label: "Pacific Time  (UTC−8/−7)" },
  { value: "America/Sao_Paulo",    label: "Brasília  (UTC−3)" },
  { value: "Europe/London",        label: "London  (UTC+0/+1)" },
  { value: "Europe/Paris",         label: "Paris / Berlin  (UTC+1/+2)" },
  { value: "Europe/Istanbul",      label: "Istanbul  (UTC+3)" },
  { value: "Asia/Dubai",           label: "Dubai  (UTC+4)" },
  { value: "Asia/Kolkata",         label: "India Standard Time  (UTC+5:30)" },
  { value: "Asia/Dhaka",           label: "Bangladesh  (UTC+6)" },
  { value: "Asia/Bangkok",         label: "Bangkok  (UTC+7)" },
  { value: "Asia/Singapore",       label: "Singapore  (UTC+8)" },
  { value: "Asia/Tokyo",           label: "Tokyo  (UTC+9)" },
  { value: "Australia/Sydney",     label: "Sydney  (UTC+10/+11)" },
  { value: "Pacific/Auckland",     label: "Auckland  (UTC+12/+13)" },
];

const DATE_FORMAT_OPTIONS = [
  { value: "DD/MM/YYYY",  label: "DD/MM/YYYY  —  27/04/2026" },
  { value: "MM/DD/YYYY",  label: "MM/DD/YYYY  —  04/27/2026" },
  { value: "YYYY-MM-DD",  label: "YYYY-MM-DD  —  2026-04-27  (ISO 8601)" },
  { value: "D MMM YYYY",  label: "D MMM YYYY  —  27 Apr 2026" },
];

const GPU_OPTIONS = [
  { value: "auto",    label: "Auto (best available)" },
  { value: "a100-40", label: "A100-40GB" },
  { value: "a100-80", label: "A100-80GB" },
  { value: "v100",    label: "V100-32GB" },
  { value: "t4",      label: "T4-16GB" },
];

const THRESHOLD_OPTIONS = [
  { value: "0.80", label: "0.80" },
  { value: "0.85", label: "0.85" },
  { value: "0.90", label: "0.90" },
  { value: "0.95", label: "0.95" },
  { value: "0.98", label: "0.98" },
];

const RETENTION_OPTIONS = [
  { value: "30d",       label: "30 days" },
  { value: "60d",       label: "60 days" },
  { value: "90d",       label: "90 days" },
  { value: "180d",      label: "6 months" },
  { value: "1y",        label: "1 year" },
  { value: "unlimited", label: "Unlimited" },
];

const COOLDOWN_OPTIONS = [
  { value: "5",  label: "5 minutes" },
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "60", label: "1 hour" },
];

const LANDING_OPTIONS = [
  { value: "dashboard",    label: "Training Dashboard" },
  { value: "deployments",  label: "Client Deployments" },
  { value: "devices",      label: "Devices" },
  { value: "model-zoo",    label: "Model Zoo" },
];

/* ── Mock data ──────────────────────────────────────────────────────────────── */

const TEAM = [
  { id: "m1", name: "Sarah Chen",     email: "sarah.chen@apexneural.com",   role: "Admin",        lastActive: "2 min ago",  status: "active"  },
  { id: "m2", name: "James Wu",       email: "james.wu@apexneural.com",     role: "ML Engineer",  lastActive: "1 hour ago", status: "active"  },
  { id: "m3", name: "Maria Lopez",    email: "maria.lopez@apexneural.com",  role: "Reviewer",     lastActive: "3 hours ago",status: "active"  },
  { id: "m4", name: "Alex Rivera",    email: "alex.rivera@apexneural.com",  role: "Data Engineer",lastActive: "1 day ago",  status: "active"  },
  { id: "m5", name: "—",              email: "new.hire@apexneural.com",     role: "Reviewer",     lastActive: "—",          status: "invited" },
];

const SESSIONS = [
  { id: "s1", device: "Chrome 124 on Windows 11",    location: "Mumbai, India",  ip: "103.xx.xx.xx", lastActive: "Now",          current: true  },
  { id: "s2", device: "Claude Code CLI",              location: "Mumbai, India",  ip: "103.xx.xx.xx", lastActive: "12 min ago",   current: false },
  { id: "s3", device: "Safari 17 on macOS Sonoma",   location: "London, UK",     ip: "87.xx.xx.xx",  lastActive: "2 days ago",   current: false },
];

const roleVariant: Record<string, "error" | "accent" | "info" | "success"> = {
  Admin: "error", "ML Engineer": "accent", Reviewer: "info", "Data Engineer": "success",
};

/* ── Notification matrix ────────────────────────────────────────────────────── */

type NotifChannel = "email" | "slack" | "inapp";
type NotifEvent = "trainingDone" | "trainingFailed" | "modelPromoted" | "modelDeployed" | "anomaly" | "deviceOffline" | "weeklyReport";

const NOTIF_EVENTS: { id: NotifEvent; label: string; description: string }[] = [
  { id: "trainingDone",   label: "Training Complete",       description: "A training run finishes successfully" },
  { id: "trainingFailed", label: "Training Failed",         description: "A run errors out or is manually stopped" },
  { id: "modelPromoted",  label: "Model Promoted",          description: "A model version is promoted to production" },
  { id: "modelDeployed",  label: "Deployment Updated",      description: "A pipeline is deployed or restarted" },
  { id: "anomaly",        label: "Anomaly / Drift",         description: "Inference anomaly or model drift is flagged" },
  { id: "deviceOffline",  label: "Device Offline",          description: "An edge device loses its heartbeat signal" },
  { id: "weeklyReport",   label: "Weekly Summary",          description: "Weekly platform performance digest" },
];

type NotifMatrix = Record<NotifEvent, Record<NotifChannel, boolean>>;

const DEFAULT_NOTIFS: NotifMatrix = {
  trainingDone:   { email: true,  slack: true,  inapp: true  },
  trainingFailed: { email: true,  slack: true,  inapp: true  },
  modelPromoted:  { email: true,  slack: false, inapp: true  },
  modelDeployed:  { email: false, slack: true,  inapp: true  },
  anomaly:        { email: false, slack: true,  inapp: true  },
  deviceOffline:  { email: true,  slack: true,  inapp: true  },
  weeklyReport:   { email: true,  slack: false, inapp: false },
};

/* ── Shared components ──────────────────────────────────────────────────────── */

const inputCls = "w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";
const labelCls = "mb-1.5 block text-xs font-semibold text-text-secondary";

function Toggle({ label, description, checked, onChange }: {
  label: string; description?: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-text-primary">{label}</p>
        {description && <p className="text-xs text-text-muted">{description}</p>}
      </div>
      <button
        type="button" role="switch" aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors", checked ? "bg-accent" : "bg-surface-3")}
      >
        <span className={cn("pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform", checked ? "translate-x-5" : "translate-x-0")} />
      </button>
    </div>
  );
}

function SaveBar({ onSave }: { onSave?: () => void }) {
  const [saved, setSaved] = useState(false);
  const handle = () => { setSaved(true); onSave?.(); setTimeout(() => setSaved(false), 2500); };
  return (
    <div className="flex justify-end pt-3">
      {saved ? (
        <Button leftIcon={<Check size={14} />} variant="secondary" onClick={handle}>Saved</Button>
      ) : (
        <Button leftIcon={<Save size={14} />} onClick={handle}>Save Changes</Button>
      )}
    </div>
  );
}

function RadioRow({ value, current, label, onChange }: { value: string; current: string; label: string; onChange: (v: string) => void }) {
  const active = value === current;
  return (
    <label className={cn("flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors", active ? "border-accent bg-accent-muted" : "border-border hover:border-accent/50")}>
      <div className={cn("h-3.5 w-3.5 shrink-0 rounded-full border-2 flex items-center justify-center", active ? "border-accent bg-accent" : "border-border bg-surface-0")}>
        {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </div>
      <span className={cn("text-xs font-mono", active ? "text-accent font-semibold" : "text-text-primary")}>{label}</span>
      <input type="radio" className="sr-only" checked={active} onChange={() => onChange(value)} />
    </label>
  );
}

/* ── Section nav ────────────────────────────────────────────────────────────── */

const SECTIONS = [
  { id: "profile",       label: "Profile",       icon: User },
  { id: "localization",  label: "Localization",  icon: Globe },
  { id: "appearance",    label: "Appearance",    icon: Monitor },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security",      label: "Security",      icon: Shield },
  { id: "team",          label: "Team",          icon: Users },
  { id: "platform",      label: "Platform",      icon: Cpu },
  { id: "integrations",  label: "Integrations",  icon: Link2 },
] as const;

type SectionId = typeof SECTIONS[number]["id"];

/* ── Page ───────────────────────────────────────────────────────────────────── */

export function SettingsPage() {
  const [active, setActive] = useState<SectionId>("profile");
  const {
    theme, setTheme,
    language, setLanguage,
    timezone, setTimezone,
    dateFormat, setDateFormat,
    timeFormat, setTimeFormat,
    numberFormat, setNumberFormat,
  } = useUIStore();

  /* Profile */
  const [firstName, setFirstName] = useState("Super");
  const [lastName,  setLastName]  = useState("Admin");
  const [phone,     setPhone]     = useState("+91 98765 43210");
  const [jobTitle,  setJobTitle]  = useState("ML Platform Lead");

  /* Localization (persisted via store — weekStart stays local) */
  const [weekStart, setWeekStart] = useState("mon");

  /* Appearance */
  const [density,      setDensity]      = useState("comfortable");
  const [landingPage,  setLandingPage]  = useState("dashboard");

  /* Notifications */
  const [notifs, setNotifs] = useState<NotifMatrix>(DEFAULT_NOTIFS);
  const toggleNotif = (ev: NotifEvent, ch: NotifChannel) =>
    setNotifs((p) => ({ ...p, [ev]: { ...p[ev], [ch]: !p[ev][ch] } }));

  /* Security */
  const [currentPwd,    setCurrentPwd]    = useState("");
  const [newPwd,        setNewPwd]        = useState("");
  const [confirmPwd,    setConfirmPwd]    = useState("");
  const [showCurrent,   setShowCurrent]   = useState(false);
  const [showNew,       setShowNew]       = useState(false);
  const [twoFA,         setTwoFA]         = useState(false);

  /* Platform */
  const [gpu,            setGpu]            = useState("auto");
  const [autoThreshold,  setAutoThreshold]  = useState("0.95");
  const [confThreshold,  setConfThreshold]  = useState("0.80");
  const [retention,      setRetention]      = useState("90d");
  const [cooldown,       setCooldown]       = useState("15");
  const [maxRuns,        setMaxRuns]        = useState("3");

  /* Integrations */
  const [slackConnected]          = useState(true);
  const [webhookUrl, setWebhookUrl] = useState("https://hooks.example.com/vision-ai");
  const [ssoEnabled, setSsoEnabled] = useState(false);
  const [smtpHost,   setSmtpHost]   = useState("smtp.apexneural.com");
  const [smtpPort,   setSmtpPort]   = useState("587");
  const [smtpUser,   setSmtpUser]   = useState("alerts@apexneural.com");

  const pwdValid = currentPwd.length > 0 && newPwd.length >= 12 && newPwd === confirmPwd;

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Platform configuration and preferences"
        icon={<div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted"><Settings size={20} className="text-accent" /></div>}
      />

      <div className="flex gap-6 items-start">

        {/* ── Sidebar nav ── */}
        <nav className="w-52 shrink-0 rounded-xl border border-border bg-surface-1 p-2 sticky top-6">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left",
                active === id
                  ? "bg-accent-muted text-accent"
                  : "text-text-muted hover:bg-surface-2 hover:text-text-primary",
              )}
            >
              <Icon size={15} className="shrink-0" />
              {label}
            </button>
          ))}
        </nav>

        {/* ── Content ── */}
        <div className="flex-1 min-w-0 space-y-6">

        {/* ── PROFILE ──────────────────────────────────────────────────────── */}
        {active === "profile" && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <User size={15} className="text-text-muted" />
                  <CardTitle>Personal Information</CardTitle>
                </div>
              </CardHeader>
              <CardBody className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>First Name</label>
                    <input className={inputCls} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>Last Name</label>
                    <input className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>Email Address</label>
                    <input className={cn(inputCls, "cursor-not-allowed opacity-60")} value="claudethree@apexneural.com" readOnly />
                    <p className="mt-1 text-2xs text-text-muted">Managed by your organization. Contact IT to change.</p>
                  </div>
                  <div>
                    <label className={labelCls}>Phone Number</label>
                    <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 000-0000" />
                  </div>
                  <div>
                    <label className={labelCls}>Job Title</label>
                    <input className={inputCls} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>Organization</label>
                    <input className={cn(inputCls, "cursor-not-allowed opacity-60")} value="Apex Neural" readOnly />
                  </div>
                </div>
                <SaveBar />
              </CardBody>
            </Card>
        )}

        {/* ── LOCALIZATION ─────────────────────────────────────────────────── */}
        {active === "localization" && (
            <div className="grid gap-6 lg:grid-cols-2">

              {/* Language */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Globe size={15} className="text-text-muted" /><CardTitle>Language</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-3">
                  <p className="text-sm text-text-muted">Controls all interface text, labels, and tooltips. Saved automatically.</p>
                  <Select value={language} onChange={setLanguage} options={LANGUAGE_OPTIONS} />
                  <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2">
                    <Check size={12} className="text-success shrink-0" />
                    <p className="text-xs text-success">
                      {LANGUAGE_OPTIONS.find((o) => o.value === language)?.label ?? language} — active language
                    </p>
                  </div>
                </CardBody>
              </Card>

              {/* Timezone */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Clock size={15} className="text-text-muted" /><CardTitle>Timezone</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-3">
                  <p className="text-sm text-text-muted">All alert timestamps, training logs, and scheduled tasks use this timezone.</p>
                  <Select value={timezone} onChange={setTimezone} options={TIMEZONE_OPTIONS} />
                  <div className="rounded-lg border border-border bg-surface-0 px-3 py-2 text-xs text-text-muted">
                    Current time in selected zone:{" "}
                    <span className="font-mono text-text-primary">
                      {new Date().toLocaleTimeString("en-US", { timeZone: timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: timeFormat === "12h" })}
                    </span>
                  </div>
                  <p className="text-2xs text-text-muted">Saved automatically — applies to all alert timestamps and log entries.</p>
                </CardBody>
              </Card>

              {/* Date & Time */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><CalendarDays size={15} className="text-text-muted" /><CardTitle>Date & Time Format</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-5">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-text-secondary">Date Format</p>
                    <div className="space-y-1.5">
                      {DATE_FORMAT_OPTIONS.map((opt) => (
                        <RadioRow key={opt.value} value={opt.value} current={dateFormat} label={opt.label} onChange={setDateFormat} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-text-secondary">Time Format</p>
                    <div className="flex gap-2">
                      {[{ v: "12h", l: "12-hour  (2:30 PM)" }, { v: "24h", l: "24-hour  (14:30)" }].map(({ v, l }) => (
                        <button key={v} onClick={() => setTimeFormat(v)}
                          className={cn("flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                            timeFormat === v ? "border-accent bg-accent-muted text-accent" : "border-border text-text-muted hover:border-accent/50")}>
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold text-text-secondary">First Day of Week</p>
                    <div className="flex gap-2">
                      {[{ v: "sun", l: "Sunday" }, { v: "mon", l: "Monday" }].map(({ v, l }) => (
                        <button key={v} onClick={() => setWeekStart(v)}
                          className={cn("flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                            weekStart === v ? "border-accent bg-accent-muted text-accent" : "border-border text-text-muted hover:border-accent/50")}>
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-2xs text-text-muted">Saved automatically.</p>
                </CardBody>
              </Card>

              {/* Number format */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Hash size={15} className="text-text-muted" /><CardTitle>Number Format</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-3">
                  <p className="text-sm text-text-muted">Controls how numbers, percentages, and large values are displayed.</p>
                  <div className="space-y-1.5">
                    {[
                      { v: "1,000.00", l: "1,000.00  —  US / UK  (comma separator, dot decimal)" },
                      { v: "1.000,00", l: "1.000,00  —  European  (dot separator, comma decimal)" },
                      { v: "1 000.00", l: "1 000.00  —  ISO  (space separator, dot decimal)" },
                    ].map(({ v, l }) => (
                      <RadioRow key={v} value={v} current={numberFormat} label={l} onChange={setNumberFormat} />
                    ))}
                  </div>
                  <p className="text-2xs text-text-muted">Saved automatically.</p>
                </CardBody>
              </Card>

            </div>
        )}

        {/* ── APPEARANCE ───────────────────────────────────────────────────── */}
        {active === "appearance" && (
            <div className="grid gap-6 lg:grid-cols-2">

              {/* Theme */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Monitor size={15} className="text-text-muted" /><CardTitle>Theme</CardTitle></div>
                </CardHeader>
                <CardBody>
                  <div className="grid grid-cols-3 gap-3">
                    {([
                      { value: "light",  label: "Light",  Icon: Sun,     bg: "bg-white border-neutral-200",     fg: "text-neutral-500" },
                      { value: "dark",   label: "Dark",   Icon: Moon,    bg: "bg-neutral-900 border-neutral-700", fg: "text-neutral-300" },
                      { value: "system", label: "System", Icon: Monitor, bg: "bg-gradient-to-br from-white to-neutral-800 border-neutral-400", fg: "text-neutral-500" },
                    ] as const).map(({ value, label, Icon, bg, fg }) => (
                      <button key={value} onClick={() => setTheme(value as "light" | "dark" | "system")}
                        className={cn("flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                          theme === value ? "border-accent ring-2 ring-accent/20" : "border-border hover:border-accent/40")}>
                        <div className={cn("flex h-12 w-full items-center justify-center rounded-lg border", bg)}>
                          <Icon size={18} className={fg} />
                        </div>
                        <span className={cn("text-xs font-medium", theme === value ? "text-accent" : "text-text-muted")}>{label}</span>
                        {theme === value && <Check size={12} className="text-accent" />}
                      </button>
                    ))}
                  </div>
                </CardBody>
              </Card>

              {/* Density */}
              <Card>
                <CardHeader><CardTitle>Interface Density</CardTitle></CardHeader>
                <CardBody className="space-y-3">
                  <p className="text-sm text-text-muted">Controls spacing and padding across the interface.</p>
                  {[
                    { v: "comfortable", l: "Comfortable", d: "More whitespace, easier to scan at a glance" },
                    { v: "compact",     l: "Compact",     d: "Tighter layout, more data visible on screen" },
                  ].map(({ v, l, d }) => (
                    <label key={v} className={cn("flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition-colors",
                      density === v ? "border-accent bg-accent-muted" : "border-border hover:border-accent/50")}>
                      <div className={cn("h-4 w-4 shrink-0 rounded-full border-2 flex items-center justify-center",
                        density === v ? "border-accent bg-accent" : "border-border")}>
                        {density === v && <span className="h-2 w-2 rounded-full bg-white" />}
                      </div>
                      <div>
                        <p className={cn("text-sm font-medium", density === v ? "text-accent" : "text-text-primary")}>{l}</p>
                        <p className="text-xs text-text-muted">{d}</p>
                      </div>
                      <input type="radio" className="sr-only" checked={density === v} onChange={() => setDensity(v)} />
                    </label>
                  ))}
                </CardBody>
              </Card>

              {/* Landing page */}
              <Card className="lg:col-span-2">
                <CardHeader><CardTitle>Default Landing Page</CardTitle></CardHeader>
                <CardBody className="space-y-3">
                  <p className="text-sm text-text-muted">The page that opens after login or when navigating to the root URL.</p>
                  <Select value={landingPage} onChange={setLandingPage} options={LANDING_OPTIONS} className="w-80" />
                  <SaveBar />
                </CardBody>
              </Card>

            </div>
        )}

        {/* ── NOTIFICATIONS ────────────────────────────────────────────────── */}
        {active === "notifications" && (
            <div className="space-y-6">

              {/* Matrix */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Bell size={15} className="text-text-muted" /><CardTitle>Notification Preferences</CardTitle></div>
                </CardHeader>
                <CardBody className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-surface-0">
                          <th className="py-3 pl-6 pr-4 text-left text-xs font-semibold text-text-muted w-1/2">Event</th>
                          {([
                            { ch: "email", Icon: Mail,          label: "Email"  },
                            { ch: "slack", Icon: MessageSquare, label: "Slack"  },
                            { ch: "inapp", Icon: Bell,          label: "In-App" },
                          ] as const).map(({ ch, Icon, label }) => (
                            <th key={ch} className="py-3 px-8 text-center text-xs font-semibold text-text-muted">
                              <div className="flex items-center justify-center gap-1.5"><Icon size={12} />{label}</div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {NOTIF_EVENTS.map((ev, i) => (
                          <tr key={ev.id} className={cn("border-b border-border/50", i % 2 === 0 && "bg-surface-0/40")}>
                            <td className="py-3.5 pl-6 pr-4">
                              <p className="text-sm font-medium text-text-primary">{ev.label}</p>
                              <p className="text-xs text-text-muted">{ev.description}</p>
                            </td>
                            {(["email", "slack", "inapp"] as NotifChannel[]).map((ch) => (
                              <td key={ch} className="py-3.5 px-8 text-center">
                                <button type="button" role="switch" aria-checked={notifs[ev.id][ch]}
                                  onClick={() => toggleNotif(ev.id, ch)}
                                  className={cn("relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors",
                                    notifs[ev.id][ch] ? "bg-accent" : "bg-surface-3")}>
                                  <span className={cn("pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                                    notifs[ev.id][ch] ? "translate-x-4" : "translate-x-0")} />
                                </button>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardBody>
              </Card>

              {/* Slack channels */}
              <Card>
                <CardHeader><CardTitle>Slack Channel Mapping</CardTitle></CardHeader>
                <CardBody className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Training Events</label>
                      <input className={inputCls} defaultValue="#ml-training" />
                    </div>
                    <div>
                      <label className={labelCls}>Deployment Events</label>
                      <input className={inputCls} defaultValue="#deployments" />
                    </div>
                    <div>
                      <label className={labelCls}>Alerts & Anomalies</label>
                      <input className={inputCls} defaultValue="#vision-alerts" />
                    </div>
                  </div>
                  <SaveBar />
                </CardBody>
              </Card>

            </div>
        )}

        {/* ── SECURITY ─────────────────────────────────────────────────────── */}
        {active === "security" && (
            <div className="grid gap-6 lg:grid-cols-2">

              {/* Change Password */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Shield size={15} className="text-text-muted" /><CardTitle>Change Password</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-3">
                  <div>
                    <label className={labelCls}>Current Password</label>
                    <div className="relative">
                      <input type={showCurrent ? "text" : "password"} className={cn(inputCls, "pr-10")}
                        value={currentPwd} onChange={(e) => setCurrentPwd(e.target.value)} placeholder="••••••••" />
                      <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                        {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>New Password</label>
                    <div className="relative">
                      <input type={showNew ? "text" : "password"} className={cn(inputCls, "pr-10")}
                        value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Min. 12 characters" />
                      <button type="button" onClick={() => setShowNew(!showNew)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                        {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {newPwd.length > 0 && newPwd.length < 12 && (
                      <p className="mt-1 text-xs text-warning">Password must be at least 12 characters.</p>
                    )}
                  </div>
                  <div>
                    <label className={labelCls}>Confirm New Password</label>
                    <input type="password" className={cn(inputCls, confirmPwd && confirmPwd !== newPwd && "border-error")}
                      value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="••••••••" />
                    {confirmPwd && confirmPwd !== newPwd && (
                      <p className="mt-1 text-xs text-error">Passwords do not match.</p>
                    )}
                  </div>
                  <div className="flex justify-end pt-1">
                    <Button disabled={!pwdValid}>Update Password</Button>
                  </div>
                </CardBody>
              </Card>

              {/* 2FA */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Smartphone size={15} className="text-text-muted" /><CardTitle>Two-Factor Authentication</CardTitle></div>
                </CardHeader>
                <CardBody>
                  <div className="divide-y divide-border">
                    <Toggle label="Enable 2FA" description="Add an extra layer of security to your account" checked={twoFA} onChange={setTwoFA} />
                  </div>
                  {twoFA && (
                    <div className="mt-4 rounded-lg border border-accent/30 bg-accent-muted p-4 space-y-3">
                      <p className="text-sm font-semibold text-accent">Setup Required</p>
                      <p className="text-xs text-text-muted">Scan the QR code with Google Authenticator, Authy, or any TOTP app.</p>
                      <div className="flex h-28 w-28 items-center justify-center rounded-lg border-2 border-dashed border-accent/40 bg-surface-0">
                        <p className="text-2xs text-text-muted text-center leading-relaxed">QR Code<br />Placeholder</p>
                      </div>
                      <p className="text-xs text-text-muted">Manual entry code:</p>
                      <p className="font-mono text-xs text-accent tracking-widest select-all">APEX-XXXX-XXXX-XXXX</p>
                      <Button size="sm">Verify & Activate</Button>
                    </div>
                  )}
                </CardBody>
              </Card>

              {/* Active sessions */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <div className="flex items-center gap-2"><LogOut size={15} className="text-text-muted" /><CardTitle>Active Sessions</CardTitle></div>
                </CardHeader>
                <CardBody className="p-0">
                  <Table>
                    <TableHead>
                      <TableTh>Device / Client</TableTh>
                      <TableTh>Location</TableTh>
                      <TableTh>IP Address</TableTh>
                      <TableTh>Last Active</TableTh>
                      <TableTh>Action</TableTh>
                    </TableHead>
                    <TableBody>
                      {SESSIONS.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell>
                            <span className="flex items-center gap-2 font-medium text-sm">
                              {s.device}
                              {s.current && <Badge variant="success" size="sm">current</Badge>}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs text-text-muted">{s.location}</TableCell>
                          <TableCell className="font-mono text-xs text-text-muted">{s.ip}</TableCell>
                          <TableCell className="text-xs text-text-muted">{s.lastActive}</TableCell>
                          <TableCell>
                            {!s.current && (
                              <Button variant="danger" size="sm" leftIcon={<LogOut size={13} />}>Revoke</Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardBody>
              </Card>

            </div>
        )}

        {/* ── TEAM ─────────────────────────────────────────────────────────── */}
        {active === "team" && (
            <Card>
              <CardHeader>
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2"><Users size={15} className="text-text-muted" /><CardTitle>Team Members</CardTitle></div>
                  <Button size="sm" leftIcon={<UserPlus size={13} />}>Invite Member</Button>
                </div>
              </CardHeader>
              <CardBody className="p-0">
                <Table>
                  <TableHead>
                    <TableTh>Name</TableTh>
                    <TableTh>Email</TableTh>
                    <TableTh>Role</TableTh>
                    <TableTh>Status</TableTh>
                    <TableTh>Last Active</TableTh>
                    <TableTh>Actions</TableTh>
                  </TableHead>
                  <TableBody>
                    {TEAM.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">
                          {m.status === "invited" ? <span className="italic text-text-muted">Pending invite</span> : m.name}
                        </TableCell>
                        <TableCell className="text-xs text-text-muted">{m.email}</TableCell>
                        <TableCell><Badge variant={roleVariant[m.role] ?? "default"} size="sm">{m.role}</Badge></TableCell>
                        <TableCell><Badge variant={m.status === "active" ? "success" : "warning"} size="sm">{m.status}</Badge></TableCell>
                        <TableCell className="text-xs text-text-muted">{m.lastActive}</TableCell>
                        <TableCell><Button variant="ghost" size="sm">Edit</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardBody>
            </Card>
        )}

        {/* ── PLATFORM ─────────────────────────────────────────────────────── */}
        {active === "platform" && (
            <div className="grid gap-6 lg:grid-cols-2">

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Cpu size={15} className="text-text-muted" /><CardTitle>Compute Defaults</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div>
                    <label className={labelCls}>Default GPU for Training Runs</label>
                    <Select value={gpu} onChange={setGpu} options={GPU_OPTIONS} />
                  </div>
                  <div>
                    <label className={labelCls}>Max Concurrent Training Runs</label>
                    <select value={maxRuns} onChange={(e) => setMaxRuns(e.target.value)}
                      className="w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none">
                      {["1","2","3","5","10"].map((v) => <option key={v}>{v}</option>)}
                    </select>
                  </div>
                  <SaveBar />
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><AlertTriangle size={15} className="text-text-muted" /><CardTitle>Detection Thresholds</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div>
                    <label className={labelCls}>Auto-Accept Confidence</label>
                    <p className="mb-2 text-xs text-text-muted">Predictions above this score are auto-accepted in the review queue.</p>
                    <Select value={autoThreshold} onChange={setAutoThreshold} options={THRESHOLD_OPTIONS} />
                  </div>
                  <div>
                    <label className={labelCls}>Alert Trigger Threshold</label>
                    <p className="mb-2 text-xs text-text-muted">Minimum confidence required to generate a client-facing alert.</p>
                    <Select value={confThreshold} onChange={setConfThreshold} options={THRESHOLD_OPTIONS} />
                  </div>
                  <SaveBar />
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Server size={15} className="text-text-muted" /><CardTitle>Data Retention</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div>
                    <label className={labelCls}>Training Artifact Retention</label>
                    <p className="mb-2 text-xs text-text-muted">How long checkpoints and run logs are kept before auto-deletion.</p>
                    <Select value={retention} onChange={setRetention} options={RETENTION_OPTIONS} />
                  </div>
                  <div>
                    <label className={labelCls}>Alert Cooldown Period</label>
                    <p className="mb-2 text-xs text-text-muted">Minimum gap between repeated alerts for the same event type.</p>
                    <Select value={cooldown} onChange={setCooldown} options={COOLDOWN_OPTIONS} />
                  </div>
                  <SaveBar />
                </CardBody>
              </Card>

              <Card>
                <CardHeader><CardTitle>Platform Info</CardTitle></CardHeader>
                <CardBody>
                  <dl className="space-y-2.5 text-sm">
                    {[
                      { label: "Version",       value: "v2.4.1" },
                      { label: "Environment",   value: "Production" },
                      { label: "Region",        value: "ap-south-1  (Mumbai)" },
                      { label: "Last Deploy",   value: "2026-04-20  03:15 UTC" },
                      { label: "Uptime (30d)",  value: "99.98%" },
                      { label: "Storage Used",  value: "1.24 TB / 5 TB" },
                    ].map(({ label, value }) => (
                      <div key={label} className="flex justify-between border-b border-border/40 pb-2 last:border-0 last:pb-0">
                        <dt className="text-text-muted">{label}</dt>
                        <dd className="font-mono text-xs text-text-primary">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </CardBody>
              </Card>

            </div>
        )}

        {/* ── INTEGRATIONS ─────────────────────────────────────────────────── */}
        {active === "integrations" && (
            <div className="grid gap-6 lg:grid-cols-2">

              {/* Slack */}
              <Card>
                <CardHeader>
                  <div className="flex w-full items-center justify-between">
                    <div className="flex items-center gap-2"><MessageSquare size={15} className="text-text-muted" /><CardTitle>Slack</CardTitle></div>
                    <Badge variant={slackConnected ? "success" : "default"}>{slackConnected ? "Connected" : "Disconnected"}</Badge>
                  </div>
                </CardHeader>
                <CardBody className="space-y-3">
                  {slackConnected ? (
                    <>
                      <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success/5 px-4 py-3">
                        <Check size={14} className="shrink-0 text-success" />
                        <div>
                          <p className="text-sm font-medium text-text-primary">apex-neural.slack.com</p>
                          <p className="text-xs text-text-muted">Connected as Vision AI Bot</p>
                        </div>
                      </div>
                      <Button variant="danger" size="sm">Disconnect</Button>
                    </>
                  ) : (
                    <Button leftIcon={<Link2 size={14} />}>Connect Slack Workspace</Button>
                  )}
                </CardBody>
              </Card>

              {/* Webhooks */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Link2 size={15} className="text-text-muted" /><CardTitle>Webhooks</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-3">
                  <p className="text-sm text-text-muted">POST events to an external endpoint. Payload is signed with HMAC-SHA256.</p>
                  <div>
                    <label className={labelCls}>Endpoint URL</label>
                    <input className={inputCls} value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://your-service.com/webhook" />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm">Save Endpoint</Button>
                    <Button variant="secondary" size="sm">Send Test Event</Button>
                  </div>
                </CardBody>
              </Card>

              {/* SMTP */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Mail size={15} className="text-text-muted" /><CardTitle>Email / SMTP</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className={labelCls}>SMTP Host</label>
                      <input className={inputCls} value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Port</label>
                      <input className={inputCls} value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Sender Email</label>
                    <input className={inputCls} value={smtpUser} onChange={(e) => setSmtpUser(e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>SMTP Password</label>
                    <input type="password" className={inputCls} placeholder="••••••••" />
                  </div>
                  <Button size="sm">Save & Test Connection</Button>
                </CardBody>
              </Card>

              {/* SSO */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2"><Shield size={15} className="text-text-muted" /><CardTitle>Single Sign-On (SSO)</CardTitle></div>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div className="divide-y divide-border">
                    <Toggle label="Enable SSO" description="Allow users to log in via your identity provider" checked={ssoEnabled} onChange={setSsoEnabled} />
                  </div>
                  {ssoEnabled && (
                    <div className="space-y-3">
                      <div>
                        <label className={labelCls}>Provider</label>
                        <select className="w-full rounded-md border border-border bg-surface-0 px-3 py-2 text-sm text-text-primary focus:border-accent focus:outline-none">
                          <option>SAML 2.0</option>
                          <option>OIDC / OAuth 2.0</option>
                          <option>Azure AD</option>
                          <option>Okta</option>
                          <option>Google Workspace</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Identity Provider URL</label>
                        <input className={inputCls} placeholder="https://your-idp.com/sso/saml" />
                      </div>
                      <Button size="sm">Save SSO Config</Button>
                    </div>
                  )}
                </CardBody>
              </Card>

            </div>
        )}

        </div>{/* end content */}
      </div>{/* end flex */}
    </div>
  );
}
