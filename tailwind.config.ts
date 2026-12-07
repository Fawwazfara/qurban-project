import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        card: "var(--bg-card)",
        raised: "var(--bg-raised)",
        ink: {
          DEFAULT: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        terracotta: {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          soft: "var(--accent-soft)",
        },
        status: {
          positive: "var(--status-positive)",
          positiveBg: "var(--status-positive-bg)",
          warning: "var(--status-warning)",
          warningBg: "var(--status-warning-bg)",
          negative: "var(--status-negative)",
          negativeBg: "var(--status-negative-bg)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        tag: "6px",
        control: "8px",
        card: "12px",
        panel: "16px",
      },
      transitionTimingFunction: {
        unslop: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      boxShadow: {
        subtle: "0 1px 2px rgba(31, 27, 22, 0.05)",
        floating: "0 8px 24px rgba(31, 27, 22, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;

