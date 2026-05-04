import { create } from "zustand";
import { persist } from "zustand/middleware";
import { i18n } from "@/lib/i18n";

type Theme = "light" | "dark" | "system";

interface UIStore {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  sidebarCollapsed: boolean;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  numberFormat: string;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setLanguage: (lang: string) => void;
  setTimezone: (tz: string) => void;
  setDateFormat: (fmt: string) => void;
  setTimeFormat: (fmt: string) => void;
  setNumberFormat: (fmt: string) => void;
}

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(resolved: "light" | "dark") {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(resolved);
}

const RTL_LANGS = new Set(["ar"]);

function applyLanguage(lang: string) {
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      theme: "light" as Theme,
      resolvedTheme: "light" as "light" | "dark",
      sidebarCollapsed: false,
      language: "en",
      timezone: "Asia/Kolkata",
      dateFormat: "DD/MM/YYYY",
      timeFormat: "24h",
      numberFormat: "1,000.00",
      setTheme: (theme: Theme) => {
        const resolved = theme === "system" ? getSystemTheme() : theme;
        applyTheme(resolved);
        set({ theme, resolvedTheme: resolved });
      },
      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setLanguage: (language: string) => {
        applyLanguage(language);
        i18n.changeLanguage(language);
        set({ language });
      },
      setTimezone:    (timezone)    => set({ timezone }),
      setDateFormat:  (dateFormat)  => set({ dateFormat }),
      setTimeFormat:  (timeFormat)  => set({ timeFormat }),
      setNumberFormat:(numberFormat)=> set({ numberFormat }),
    }),
    {
      name: "platform-ui",
      partialize: (s) => ({
        theme: s.theme,
        sidebarCollapsed: s.sidebarCollapsed,
        language: s.language,
        timezone: s.timezone,
        dateFormat: s.dateFormat,
        timeFormat: s.timeFormat,
        numberFormat: s.numberFormat,
      }),
    },
  ),
);

if (typeof window !== "undefined") {
  const stored = localStorage.getItem("platform-ui");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const theme: Theme = parsed?.state?.theme ?? "light";
      const resolved = theme === "system" ? getSystemTheme() : theme;
      applyTheme(resolved);
      const lang: string = parsed?.state?.language ?? "en";
      applyLanguage(lang);
      i18n.changeLanguage(lang);
    } catch {
      applyTheme("light");
    }
  }
}
