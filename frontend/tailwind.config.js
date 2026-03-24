/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#0a0e1a',
          deeper: '#060a14',
          panel: '#0f1628',
          border: '#1a2340',
          blue: '#00d4ff',
          purple: '#a855f7',
          pink: '#ec4899',
          green: '#00ff88',
          yellow: '#fbbf24',
          red: '#ef4444',
        },
      },
      boxShadow: {
        'neon-blue': '0 0 5px #00d4ff, 0 0 20px rgba(0, 212, 255, 0.3)',
        'neon-purple': '0 0 5px #a855f7, 0 0 20px rgba(168, 85, 247, 0.3)',
        'neon-green': '0 0 5px #00ff88, 0 0 20px rgba(0, 255, 136, 0.3)',
        'neon-pink': '0 0 5px #ec4899, 0 0 20px rgba(236, 72, 153, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #00d4ff, 0 0 10px rgba(0, 212, 255, 0.2)' },
          '100%': { boxShadow: '0 0 10px #00d4ff, 0 0 30px rgba(0, 212, 255, 0.4)' },
        },
      },
    },
  },
  plugins: [],
}
