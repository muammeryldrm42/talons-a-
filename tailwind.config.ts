import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        talons: {
          bg: '#08090d',
          surface: '#0f1117',
          elevated: '#161921',
          border: '#1e2230',
          'border-bright': '#2a3040',
          cyan: '#00e5ff',
          'cyan-dim': '#00b8cc',
          'cyan-glow': 'rgba(0, 229, 255, 0.15)',
          gold: '#ffd700',
          'gold-dim': '#b8960f',
          red: '#ff3b5c',
          green: '#00e676',
          purple: '#b388ff',
          text: '#e8eaf6',
          'text-dim': '#8892b0',
          'text-muted': '#4a5568',
        },
      },
      fontFamily: {
        display: ['"Archivo Black"', '"SF Pro Display"', 'system-ui', 'sans-serif'],
        sans: ['"DM Sans"', '"SF Pro Text"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"SF Mono"', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.4s ease-out',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        'typing-dot': 'typing-dot 1.4s infinite',
        'glow-ring': 'glow-ring 3s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 229, 255, 0.1)' },
          '50%': { boxShadow: '0 0 40px rgba(0, 229, 255, 0.25)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(16px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'typing-dot': {
          '0%, 60%, 100%': { opacity: '0.2', transform: 'scale(0.8)' },
          '30%': { opacity: '1', transform: 'scale(1)' },
        },
        'glow-ring': {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
      },
      backgroundImage: {
        'grid-pattern': `linear-gradient(rgba(30, 34, 48, 0.4) 1px, transparent 1px),
                         linear-gradient(90deg, rgba(30, 34, 48, 0.4) 1px, transparent 1px)`,
        'radial-glow': 'radial-gradient(ellipse at center, rgba(0, 229, 255, 0.06) 0%, transparent 70%)',
      },
      backgroundSize: {
        'grid': '32px 32px',
      },
    },
  },
  plugins: [],
};

export default config;
