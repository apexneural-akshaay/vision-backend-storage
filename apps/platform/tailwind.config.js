/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    fontSize: {
      "2xs": ["0.625rem", { lineHeight: "1.4" }],
      xs:    ["0.6875rem", { lineHeight: "1.45" }],
      sm:    ["0.8125rem", { lineHeight: "1.5" }],
      base:  ["0.875rem", { lineHeight: "1.5" }],
      md:    ["0.9375rem", { lineHeight: "1.5" }],
      lg:    ["1.0625rem", { lineHeight: "1.4" }],
      xl:    ["1.25rem", { lineHeight: "1.35" }],
      "2xl": ["1.5rem", { lineHeight: "1.3" }],
      "3xl": ["1.875rem", { lineHeight: "1.25" }],
    },
    extend: {
      fontFamily: {
        sans:      ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono:      ["JetBrains Mono", "Fira Code", "Cascadia Code", "monospace"],
        "ibm-sans": ['"IBM Plex Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        "ibm-mono": ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        surface: {
          0: "var(--surface-0)",
          1: "var(--surface-1)",
          2: "var(--surface-2)",
          3: "var(--surface-3)",
          4: "var(--surface-4)",
        },
        text: {
          primary:   "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted:     "var(--text-muted)",
          disabled:  "var(--text-disabled)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          hover:   "var(--accent-hover)",
          muted:   "var(--accent-muted)",
        },
        success: {
          DEFAULT: "var(--success)",
          muted:   "var(--success-muted)",
          border:  "var(--success-border)",
        },
        warning: {
          DEFAULT: "var(--warning)",
          muted:   "var(--warning-muted)",
          border:  "var(--warning-border)",
        },
        error: {
          DEFAULT: "var(--error)",
          muted:   "var(--error-muted)",
          border:  "var(--error-border)",
        },
        info: {
          DEFAULT: "var(--info)",
          muted:   "var(--info-muted)",
          border:  "var(--info-border)",
        },
        stage: {
          dataset:         "var(--stage-dataset)",
          train:           "var(--stage-train)",
          inference:       "var(--stage-inference)",
          "output-review": "var(--stage-output-review)",
          retrain:         "var(--stage-retrain)",
          evaluation:      "var(--stage-evaluation)",
          promotion:       "var(--stage-promotion)",
        },
        border: {
          DEFAULT:  "var(--border-default)",
          subtle:   "var(--border-subtle)",
          emphasis: "var(--border-emphasis)",
          accent:   "var(--border-accent)",
        },
        // User app brand + ANSI safety palette
        brand: {
          50:  "rgb(var(--c-brand-50) / <alpha-value>)",
          100: "rgb(var(--c-brand-100) / <alpha-value>)",
          200: "rgb(var(--c-brand-200) / <alpha-value>)",
          300: "rgb(var(--c-brand-300) / <alpha-value>)",
          400: "rgb(var(--c-brand-400) / <alpha-value>)",
          500: "rgb(var(--c-brand-500) / <alpha-value>)",
          600: "rgb(var(--c-brand-600) / <alpha-value>)",
          700: "rgb(var(--c-brand-700) / <alpha-value>)",
          800: "rgb(var(--c-brand-800) / <alpha-value>)",
          900: "rgb(var(--c-brand-900) / <alpha-value>)",
        },
        ansi: {
          danger:  "rgb(var(--ansi-danger))",
          warning: "rgb(var(--ansi-warning))",
          caution: "rgb(var(--ansi-caution))",
          safe:    "rgb(var(--ansi-safe))",
          notice:  "rgb(var(--ansi-notice))",
          vega:    "rgb(var(--ansi-vega))",
        },
      },
      borderRadius: {
        card:   "var(--radius-card)",
        button: "var(--radius-button)",
        badge:  "var(--radius-badge)",
        input:  "var(--radius-input)",
        modal:  "var(--radius-modal)",
      },
      spacing: {
        "sidebar-collapsed": "var(--sidebar-collapsed)",
        "sidebar-expanded":  "var(--sidebar-expanded)",
        topbar:              "var(--topbar-height)",
        "loop-nav":          "var(--loop-nav-height)",
      },
      maxWidth: {
        content: "var(--content-max-width)",
      },
      boxShadow: {
        card:         "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
        dropdown:     "var(--shadow-dropdown)",
        modal:        "var(--shadow-modal)",
        elevated:     "0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)",
      },
      animation: {
        "fade-in":        "fade-in 0.2s ease-out",
        "slide-in-right": "slide-in-right 0.25s ease-out",
        "slide-in-up":    "slide-in-up 0.2s ease-out",
        "pulse-subtle":   "pulse-subtle 2s infinite",
        // User app animations
        bellShake:        "bellShake 0.6s ease-in-out",
        badgePulse:       "badgePulse 0.3s ease-out",
        toastSlideUp:     "toastSlideUp 220ms ease-out",
        toastSlideRight:  "toastSlideRight 220ms ease-out",
        toastFadeOut:     "toastFadeOut 180ms ease-in",
        progressShrink:   "progressShrink linear forwards",
        bboxPulse:        "bboxPulse 1.4s ease-in-out infinite",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        "slide-in-right": {
          from: { transform: "translateX(-8px)", opacity: "0" },
          to:   { transform: "translateX(0)", opacity: "1" },
        },
        "slide-in-up": {
          from: { transform: "translateY(4px)", opacity: "0" },
          to:   { transform: "translateY(0)", opacity: "1" },
        },
        "pulse-subtle": {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.7" },
        },
        // User app keyframes
        bellShake: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "15%":      { transform: "rotate(15deg)" },
          "30%":      { transform: "rotate(-12deg)" },
          "45%":      { transform: "rotate(10deg)" },
          "60%":      { transform: "rotate(-8deg)" },
          "75%":      { transform: "rotate(5deg)" },
        },
        badgePulse: {
          "0%, 100%": { transform: "scale(1)" },
          "50%":      { transform: "scale(1.3)" },
        },
        toastSlideUp: {
          from: { transform: "translateY(120%)", opacity: "0" },
          to:   { transform: "translateY(0)",    opacity: "1" },
        },
        toastSlideRight: {
          from: { transform: "translateX(110%)", opacity: "0" },
          to:   { transform: "translateX(0)",    opacity: "1" },
        },
        toastFadeOut: {
          from: { opacity: "1" },
          to:   { opacity: "0" },
        },
        progressShrink: {
          from: { transform: "scaleX(1)" },
          to:   { transform: "scaleX(0)" },
        },
        bboxPulse: {
          "0%, 100%": { opacity: "0.9" },
          "50%":      { opacity: "0.5" },
        },
      },
    },
  },
  plugins: [
    require("@tailwindcss/container-queries"),
    require("tailwindcss-animate"),
  ],
};
