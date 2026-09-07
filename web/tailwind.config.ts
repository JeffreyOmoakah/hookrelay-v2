import type { Config } from "tailwindcss"
import tailwindAnimate from "tailwindcss-animate"

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "monospace"],
      },
      colors: {
        border: "var(--hairline)",
        input: "var(--hairline)",
        ring: "var(--link)",
        background: "var(--canvas-soft)",
        foreground: "var(--ink)",
        primary: {
          DEFAULT: "var(--ink)",
          foreground: "var(--canvas)",
        },
        secondary: {
          DEFAULT: "var(--canvas-soft)",
          foreground: "var(--ink)",
        },
        destructive: {
          DEFAULT: "var(--error)",
          foreground: "var(--canvas)",
        },
        muted: {
          DEFAULT: "var(--canvas-soft-2)",
          foreground: "var(--mute)",
        },
        accent: {
          DEFAULT: "var(--canvas-soft-2)",
          foreground: "var(--ink)",
        },
        popover: {
          DEFAULT: "var(--canvas)",
          foreground: "var(--ink)",
        },
        card: {
          DEFAULT: "var(--canvas)",
          foreground: "var(--ink)",
        },
        link: "var(--link)",
        "link-deep": "var(--link-deep)",
        success: "var(--success)",
        warning: "var(--warning)",
        "warning-soft": "var(--warning-soft)",
        violet: "var(--violet)",
        cyan: "var(--cyan)",
      },
      borderRadius: {
        lg: "12px",
        md: "8px",
        sm: "6px",
        xs: "4px",
        pill: "100px",
        "pill-sm": "64px",
        full: "9999px",
      },
      maxWidth: {
        "page": "1400px",
      },
      fontSize: {
        "display-xl": ["48px", { lineHeight: "48px", letterSpacing: "-2.4px", fontWeight: "600" }],
        "display-lg": ["32px", { lineHeight: "40px", letterSpacing: "-1.28px", fontWeight: "600" }],
        "display-md": ["24px", { lineHeight: "32px", letterSpacing: "-0.96px", fontWeight: "600" }],
        "display-sm": ["20px", { lineHeight: "28px", letterSpacing: "-0.6px", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "28px" }],
        "body-md": ["16px", { lineHeight: "24px" }],
        "body-sm": ["14px", { lineHeight: "20px", letterSpacing: "-0.28px" }],
        "body-sm-strong": ["14px", { lineHeight: "20px", letterSpacing: "-0.28px", fontWeight: "600" }],
        "caption": ["12px", { lineHeight: "16px" }],
        "code": ["13px", { lineHeight: "20px" }],
      },
      spacing: {
        "xxs": "4px",
        "xs": "8px",
        "sm": "12px",
        "md": "16px",
        "lg": "24px",
        "xl": "32px",
        "2xl": "40px",
        "3xl": "48px",
        "4xl": "64px",
        "5xl": "96px",
        "6xl": "128px",
        "section": "192px",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        "pulse-live": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        blink: "blink 1s step-end infinite",
        "pulse-live": "pulse-live 2s ease-in-out infinite",
      },
    },
  },
  plugins: [tailwindAnimate],
}
export default config
