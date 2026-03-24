import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "var(--font-sans)", "system-ui", "sans-serif"]
      },
      colors: {
        canvas: "var(--color-canvas)",
        surface: "var(--color-surface)",
        foreground: "var(--color-text)",
        muted: "var(--color-text-muted)",
        subtle: "var(--color-text-subtle)",
        border: "var(--color-border)",
        "border-subtle": "var(--color-border-subtle)",
        accent: "var(--color-accent)",
        "accent-hover": "var(--color-accent-hover)",
        "accent-soft": "var(--color-accent-soft)",
        income: "var(--color-income)",
        "income-soft": "var(--color-income-soft)",
        expense: "var(--color-expense)",
        "expense-soft": "var(--color-expense-soft)",
        positive: "var(--color-positive)",
        negative: "var(--color-negative)",
        "nav-active": "var(--color-nav-active)",
        "nav-hover": "var(--color-nav-hover)"
      },
      borderRadius: {
        card: "var(--radius-card)",
        pill: "var(--radius-pill)"
      },
      boxShadow: {
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)"
      },
      spacing: {
        sidebar: "var(--sidebar-width)",
        topbar: "var(--topbar-height)"
      }
    }
  },
  plugins: []
} satisfies Config;
