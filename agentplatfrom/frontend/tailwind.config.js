/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        obsidian: "#050811",
        navy: "#0A1020",
        panel: "#0E1528",
        border: "#1E2942",
        electric: "#3B82F6",
        violet: "#8B5CF6",
      },
      boxShadow: {
        glow: "0 0 24px -6px rgba(59, 130, 246, 0.35)",
        "glow-purple": "0 0 24px -6px rgba(139, 92, 246, 0.35)",
      },
    },
  },
  plugins: [],
};
