import type { Config } from "tailwindcss";

/**
 * Design tokens follow Apple's macOS Human Interface Guidelines.
 * Colours are CSS variables (see globals.css) so light/dark appearance and
 * the accent colour can change at runtime.
 */
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        accent: "rgb(var(--accent) / <alpha-value>)",
        label: "var(--label)",
        "label-2": "var(--label-2)",
        "label-3": "var(--label-3)",
        separator: "var(--separator)",
        window: "var(--window-bg)",
        content: "var(--content-bg)",
        toolbar: "var(--toolbar-bg)",
        sidebar: "var(--sidebar-bg)",
        control: "var(--control-bg)",
        fill: "var(--fill)",
        "fill-2": "var(--fill-2)",
        grouped: "var(--grouped-bg)",
        sys: {
          red: "var(--sys-red)",
          orange: "var(--sys-orange)",
          yellow: "var(--sys-yellow)",
          green: "var(--sys-green)",
          mint: "var(--sys-mint)",
          teal: "var(--sys-teal)",
          cyan: "var(--sys-cyan)",
          blue: "var(--sys-blue)",
          indigo: "var(--sys-indigo)",
          purple: "var(--sys-purple)",
          pink: "var(--sys-pink)",
          brown: "var(--sys-brown)",
          gray: "var(--sys-gray)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      // macOS HIG text styles (points == CSS px at 1x)
      fontSize: {
        "mac-large": ["26px", { lineHeight: "32px", letterSpacing: "0.22px" }],
        "mac-title1": ["22px", { lineHeight: "26px", letterSpacing: "-0.26px" }],
        "mac-title2": ["17px", { lineHeight: "22px", letterSpacing: "-0.43px" }],
        "mac-title3": ["15px", { lineHeight: "20px", letterSpacing: "-0.23px" }],
        "mac-body": ["13px", { lineHeight: "16px", letterSpacing: "-0.08px" }],
        "mac-callout": ["12px", { lineHeight: "15px", letterSpacing: "0px" }],
        "mac-sub": ["11px", { lineHeight: "14px", letterSpacing: "0.06px" }],
        "mac-foot": ["10px", { lineHeight: "13px", letterSpacing: "0.12px" }],
      },
      borderRadius: {
        window: "10px",
        menu: "7px",
      },
      keyframes: {
        "window-open": {
          "0%": { opacity: "0", transform: "scale(0.94)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "window-close": {
          "0%": { opacity: "1", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(0.94)" },
        },
        "dock-bounce": {
          "0%, 100%": { transform: "translateY(0)" },
          "25%, 75%": { transform: "translateY(-22px)" },
          "50%": { transform: "translateY(0)" },
        },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.96) translateY(-4px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(110%)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "launchpad-in": {
          "0%": { opacity: "0", transform: "scale(1.08)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-10px)" },
          "40%, 80%": { transform: "translateX(10px)" },
        },
        "frog-pop": {
          "0%": { transform: "translateY(70%) scale(0.8)" },
          "100%": { transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "window-open": "window-open 220ms cubic-bezier(0.2, 0.9, 0.3, 1.1)",
        "window-close": "window-close 160ms ease-in forwards",
        "dock-bounce": "dock-bounce 1.1s ease-in-out 1",
        "fade-in": "fade-in 200ms ease-out",
        "pop-in": "pop-in 140ms ease-out",
        "slide-in-right": "slide-in-right 380ms cubic-bezier(0.2, 0.9, 0.3, 1)",
        "launchpad-in": "launchpad-in 240ms cubic-bezier(0.2, 0.9, 0.3, 1)",
        shake: "shake 400ms ease-in-out",
        "frog-pop": "frog-pop 140ms ease-out",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
} satisfies Config;
