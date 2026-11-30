export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: { DEFAULT: '#090909', 800: '#10100E', 700: '#171612', 600: '#1E1C17' },
        amber: { DEFAULT: '#FFB02E', deep: '#E58A19', champagne: '#FFC857' },
        ivory: { DEFAULT: '#F5F0E8', mute: '#A7A196', dim: '#666159' },
        status: { pending: '#E9A23B', progress: '#D6B45C', resolved: '#7DBB87', critical: '#D96C55' },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        editorial: ['Fraunces', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.6s cubic-bezier(.2,.6,.4,1) infinite',
        'dash-flow': 'dash-flow 1.6s linear infinite',
        floaty: 'floaty 7s ease-in-out infinite',
        flicker: 'flicker 4s linear infinite',
        marquee: 'marquee 36s linear infinite',
        'spin-slow': 'spin 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};